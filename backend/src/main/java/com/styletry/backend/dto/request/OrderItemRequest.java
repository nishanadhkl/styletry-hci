package com.styletry.backend.dto.request;

import lombok.Data;

@Data
public class OrderItemRequest {
    private Long variantId;
    private Long productId;
    private Integer quantity;
}
