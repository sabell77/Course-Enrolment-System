package com.course.enrolment.util;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class ScheduleParser {

    private static final Pattern PATTERN = Pattern.compile(
            "^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\s+(\\d{1,2}:\\d{2}\\s+[AP]M)\\s*-\\s*(\\d{1,2}:\\d{2}\\s+[AP]M)$",
            Pattern.CASE_INSENSITIVE
    );

    private static final DateTimeFormatter TIME_FORMATTER = 
            DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH);

    public static class TimeSlot {
        private final String day;
        private final LocalTime startTime;
        private final LocalTime endTime;

        public TimeSlot(String day, LocalTime startTime, LocalTime endTime) {
            this.day = day;
            this.startTime = startTime;
            this.endTime = endTime;
        }

        public String getDay() {
            return day;
        }

        public boolean overlapsWith(TimeSlot other) {
            if (!this.day.equalsIgnoreCase(other.day)) {
                return false;
            }
            // Overlap check: (StartA < EndB) AND (EndA > StartB)
            return this.startTime.isBefore(other.endTime) && this.endTime.isAfter(other.startTime);
        }
    }

    public static TimeSlot parse(String scheduleString) {
        if (scheduleString == null) return null;
        Matcher matcher = PATTERN.matcher(scheduleString.trim());
        if (!matcher.matches()) return null;

        String day = matcher.group(1);
        LocalTime start = LocalTime.parse(matcher.group(2).toUpperCase(), TIME_FORMATTER);
        LocalTime end = LocalTime.parse(matcher.group(3).toUpperCase(), TIME_FORMATTER);

        return new TimeSlot(day, start, end);
    }
}