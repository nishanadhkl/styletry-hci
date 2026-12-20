package com.styletry.backend.repository;

import com.styletry.backend.model.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    boolean existsByVariantId(Long variantId);
    boolean existsByProductId(Long productId);
}
