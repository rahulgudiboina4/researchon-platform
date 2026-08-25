package com.researchon;

import com.researchon.model.User;
import com.researchon.model.UserRole;
import com.researchon.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@SpringBootApplication
public class ReseArchonApplication {

    public static void main(String[] args) {
        SpringApplication.run(ReseArchonApplication.class, args);
    }

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository, PasswordEncoder encoder) {
        return args -> {
            // Seed default users if table is empty
            if (userRepository.count() == 0) {
                User student1 = User.builder()
                        .email("student@researchon.com")
                        .passwordHash(encoder.encode("password123"))
                        .fullName("Arjun Mehta")
                        .role(UserRole.STUDENT)
                        .department("Computer Science & Engineering")
                        .build();

                User student2 = User.builder()
                        .email("student2@researchon.com")
                        .passwordHash(encoder.encode("password123"))
                        .fullName("Simran Kaur")
                        .role(UserRole.STUDENT)
                        .department("Computer Science & Engineering")
                        .build();

                User guide = User.builder()
                        .email("guide@researchon.com")
                        .passwordHash(encoder.encode("password123"))
                        .fullName("anjaiah pole")
                        .role(UserRole.GUIDE)
                        .department("Computer Science & Engineering")
                        .build();

                User coordinator = User.builder()
                        .email("coordinator@researchon.com")
                        .passwordHash(encoder.encode("password123"))
                        .fullName("apparao")
                        .role(UserRole.COORDINATOR)
                        .department("Information Technology")
                        .build();

                User admin = User.builder()
                        .email("admin@researchon.com")
                        .passwordHash(encoder.encode("password123"))
                        .fullName("System Administrator")
                        .role(UserRole.ADMIN)
                        .department("Administration")
                        .build();

                userRepository.saveAll(List.of(student1, student2, guide, coordinator, admin));
                System.out.println(">>> Database Seeded with default roles and credentials successfully.");
            }
        };
    }
}
