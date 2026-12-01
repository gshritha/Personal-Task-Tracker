package com.personaltracker.Personal.Task.Tracker.exception;

public class TaskValidationException extends RuntimeException {
    public TaskValidationException(String message) {
        super(message);
    }
}