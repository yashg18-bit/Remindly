package com.remindly.common;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;

import static org.assertj.core.api.Assertions.assertThat;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void handleNotFoundReturns404ProblemDetail() {
        ProblemDetail detail = handler.handleNotFound(new ResourceNotFoundException("Item missing"));
        assertThat(detail.getStatus()).isEqualTo(HttpStatus.NOT_FOUND.value());
        assertThat(detail.getDetail()).isEqualTo("Item missing");
    }

    @Test
    void handleBadRequestReturns400ProblemDetail() {
        ProblemDetail detail = handler.handleBadRequest(new IllegalArgumentException("Invalid input"));
        assertThat(detail.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST.value());
        assertThat(detail.getDetail()).isEqualTo("Invalid input");
    }
}
