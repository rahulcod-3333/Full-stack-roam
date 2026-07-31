package com.example.AirBnb_Project.Controller;

import com.example.AirBnb_Project.Service.BookingService;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.net.Webhook;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RequestMapping("/webhook")
@RestController
@RequiredArgsConstructor
@Slf4j
public class WebhookController {
    private final BookingService bookingService;

    @Value("${stripe.webhook.secret}")
    private String endpointSecret;

    @GetMapping
    public ResponseEntity<String> response(){
        return ResponseEntity.ok("webhook endpoint is working");
    }
    @PostMapping
    public ResponseEntity<String> capturePayments(@RequestBody String payload , @RequestHeader("Stripe-Signature")String sigHeader){
        if (sigHeader == null) {
            System.out.println("⚠️ Warning: Request received without Stripe-Signature header!");
            return ResponseEntity.status(400).body("Missing signature header");
        }
        try{
            Event event = Webhook.constructEvent(payload,sigHeader,endpointSecret);
            bookingService.capturePayment(event);
            return ResponseEntity.ok("Webhook process successfully");

        } catch (SignatureVerificationException e) {
            log.error("signature invalid");
            return ResponseEntity.status(400).body("invalid , signature exception");
        }
        catch (Exception e){
            log.error("Webhook processing failed", e);
            return ResponseEntity.status(500).body("Error processing webhook");
        }
    }
}
