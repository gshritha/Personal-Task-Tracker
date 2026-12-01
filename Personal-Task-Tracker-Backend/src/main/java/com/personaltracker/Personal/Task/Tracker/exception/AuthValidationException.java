package com.personaltracker.Personal.Task.Tracker.exception;

public class AuthValidationException extends RuntimeException {
    public AuthValidationException(String message) {
        super(message);
    }
}