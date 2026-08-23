package com.course.enrolment;

import com.course.enrolment.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class EnrolmentApplication {

    public static void main(String[] args) {
        SpringApplication.run(EnrolmentApplication.class, args);
    }

    @Bean
    CommandLineRunner testConnection(UserRepository userRepository) {
        return args -> {
            System.out.println("----------------------------------------");
            System.out.println("Testing MongoDB Connection...");
            long count = userRepository.count();
            System.out.println("MongoDB Connected! Current user count: " + count);
            System.out.println("----------------------------------------");
        };
    }
}