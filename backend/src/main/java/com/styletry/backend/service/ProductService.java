package com.styletry.backend.service;

import com.styletry.backend.dto.request.ProductRequest;
import com.styletry.backend.dto.response.PageResponse;
import com.styletry.backend.dto.response.ProductResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ProductService {
    ProductResponse addProduct(ProductRequest request);
    PageResponse<ProductResponse> getProductsPage(String category, Boolean saleOnly, Boolean newOnly, String query, boolean includeInactive, Pageable pageable);
    List<ProductResponse> getAllProducts(boolean includeInactive);
    ProductResponse getProductById(Long id, boolean includeInactive);
    List<ProductResponse> getProductsByCategory(String category, boolean includeInactive);
    List<ProductResponse> getSaleProducts(boolean includeInactive);
    List<ProductResponse> getNewArrivals(boolean includeInactive);
    List<ProductResponse> searchProducts(String name, boolean includeInactive);
    ProductResponse updateProduct(Long id, ProductRequest request);
    void deleteProduct(Long id);
}
