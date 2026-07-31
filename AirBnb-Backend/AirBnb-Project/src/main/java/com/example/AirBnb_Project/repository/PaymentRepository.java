package com.example.AirBnb_Project.repository;

import com.example.AirBnb_Project.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PaymentRepository extends JpaRepository<Payment ,Long> {
    boolean existsByTransactionId(String transactionId);
}
