package com.course.enrolment.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.*;

class ScheduleParserTest {

    // ==========================================
    // 1. Tests for ScheduleParser.parse()
    // ==========================================

    @Test
    @DisplayName("Should correctly parse a valid schedule string")
    void parse_ValidString_ReturnsTimeSlot() {
        String schedule = "Monday 08:00 AM - 10:00 AM";
        
        ScheduleParser.TimeSlot slot = ScheduleParser.parse(schedule);

        assertNotNull(slot, "Parsed TimeSlot should not be null");
        assertEquals("Monday", slot.getDay());
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "InvalidScheduleFormat",
        "Monday 08:00AM - 10:00AM", // Missing space before AM/PM
        "Funday 08:00 AM - 10:00 AM", // Invalid format if regex expects exact matching
        ""
    })
    @DisplayName("Should return null for invalid or malformed schedule strings")
    void parse_InvalidString_ReturnsNull(String invalidSchedule) {
        ScheduleParser.TimeSlot slot = ScheduleParser.parse(invalidSchedule);

        assertNull(slot, "Invalid schedule should return null");
    }

    @Test
    @DisplayName("Should return null when input is null")
    void parse_NullInput_ReturnsNull() {
        assertNull(ScheduleParser.parse(null));
    }

    // ==========================================
    // 2. Tests for TimeSlot.overlapsWith()
    // ==========================================

    @Test
    @DisplayName("Should return true when two timeslots overlap on the same day")
    void overlapsWith_OverlappingTimeSameDay_ReturnsTrue() {
        ScheduleParser.TimeSlot slot1 = ScheduleParser.parse("Monday 08:00 AM - 10:00 AM");
        ScheduleParser.TimeSlot slot2 = ScheduleParser.parse("Monday 09:00 AM - 11:00 AM");

        assertNotNull(slot1);
        assertNotNull(slot2);
        assertTrue(slot1.overlapsWith(slot2), "08-10 AM and 09-11 AM on Monday should overlap");
        assertTrue(slot2.overlapsWith(slot1), "Overlap check should be symmetric");
    }

    @Test
    @DisplayName("Should return false for back-to-back classes (e.g. 10:00 AM end and start)")
    void overlapsWith_BackToBackSameDay_ReturnsFalse() {
        ScheduleParser.TimeSlot slot1 = ScheduleParser.parse("Monday 08:00 AM - 10:00 AM");
        ScheduleParser.TimeSlot slot2 = ScheduleParser.parse("Monday 10:00 AM - 12:00 PM");

        assertNotNull(slot1);
        assertNotNull(slot2);
        assertFalse(slot1.overlapsWith(slot2), "Back-to-back classes at 10:00 AM should NOT overlap");
    }

    @Test
    @DisplayName("Should return false for same time slots on different days")
    void overlapsWith_SameTimeDifferentDays_ReturnsFalse() {
        ScheduleParser.TimeSlot slot1 = ScheduleParser.parse("Monday 08:00 AM - 10:00 AM");
        ScheduleParser.TimeSlot slot2 = ScheduleParser.parse("Tuesday 08:00 AM - 10:00 AM");

        assertNotNull(slot1);
        assertNotNull(slot2);
        assertFalse(slot1.overlapsWith(slot2), "Same times on different days should NOT overlap");
    }

    @Test
    @DisplayName("Should handle case-insensitive day comparison")
    void overlapsWith_CaseInsensitiveDay_ReturnsTrue() {
        ScheduleParser.TimeSlot slot1 = ScheduleParser.parse("monday 08:00 AM - 10:00 AM");
        ScheduleParser.TimeSlot slot2 = ScheduleParser.parse("MONDAY 09:00 AM - 11:00 AM");

        assertNotNull(slot1);
        assertNotNull(slot2);
        assertTrue(slot1.overlapsWith(slot2), "Day matching should be case-insensitive");
    }
}