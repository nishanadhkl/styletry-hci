package com.styletry.backend.service;

import com.styletry.backend.dto.request.ProductRequest;
import com.styletry.backend.dto.response.PageResponse;
import com.styletry.backend.dto.response.ProductResponse;
import com.styletry.backend.model.Product;
import com.styletry.backend.model.Variant;
import com.styletry.backend.repository.CartItemRepository;
import com.styletry.backend.repository.OrderItemRepository;
import com.styletry.backend.repository.ProductRepository;
import com.styletry.backend.repository.VariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final VariantRepository variantRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderItemRepository orderItemRepository;

    @Override
    public ProductResponse addProduct(ProductRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setCategory(request.getCategory());
        product.setImageUrl(request.getImageUrl());
        product.setStock(request.getStock());
        product.setSize(request.getSize());
        product.setColor(request.getColor());
        product.setActive(request.getActive() != null ? request.getActive() : true);
        product.setDiscountPercent(request.getDiscountPercent() != null ? request.getDiscountPercent() : 0);
        product.setIsNewArrival(request.getIsNewArrival() != null ? request.getIsNewArrival() : false);

        Product saved = productRepository.save(product);
        return mapToResponse(saved);
    }

    @Override
    public PageResponse<ProductResponse> getProductsPage(String category, Boolean saleOnly, Boolean newOnly, String query, boolean includeInactive, Pageable pageable) {
        String normalizedCategory = category == null || category.isBlank() ? null : category;
        String normalizedQuery = query == null || query.isBlank() ? null : query.trim();

        return PageResponse.from(productRepository
                .findProductsPage(
                        normalizedCategory,
                        !includeInactive,
                        Boolean.TRUE.equals(saleOnly),
                        Boolean.TRUE.equals(newOnly),
                        normalizedQuery,
                        pageable
                )
                .map(this::mapToResponse));
    }

    @Override
    public List<ProductResponse> getAllProducts(boolean includeInactive) {
        return (includeInactive ? productRepository.findAll() : productRepository.findByActiveTrue())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ProductResponse getProductById(Long id, boolean includeInactive) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (!includeInactive && !Boolean.TRUE.equals(product.getActive())) {
            throw new RuntimeException("Product not found");
        }
        return mapToResponse(product);
    }

    @Override
    public List<ProductResponse> getProductsByCategory(String category, boolean includeInactive) {
        return (includeInactive ? productRepository.findByCategory(category) : productRepository.findByCategoryAndActiveTrue(category))
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getSaleProducts(boolean includeInactive) {
        return (includeInactive ? productRepository.findByDiscountPercentGreaterThan(0) : productRepository.findByDiscountPercentGreaterThanAndActiveTrue(0))
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getNewArrivals(boolean includeInactive) {
        return (includeInactive ? productRepository.findByIsNewArrivalTrue() : productRepository.findByIsNewArrivalTrueAndActiveTrue())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> searchProducts(String name, boolean includeInactive) {
        return (includeInactive ? productRepository.findByNameContainingIgnoreCase(name) : productRepository.findByNameContainingIgnoreCaseAndActiveTrue(name))
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setCategory(request.getCategory());
        product.setImageUrl(request.getImageUrl());
        product.setStock(request.getStock());
        product.setSize(request.getSize());
        product.setColor(request.getColor());
        product.setActive(request.getActive() != null ? request.getActive() : product.getActive());
        product.setDiscountPercent(request.getDiscountPercent() != null ? request.getDiscountPercent() : 0);
        product.setIsNewArrival(request.getIsNewArrival() != null ? request.getIsNewArrival() : false);

        Product updated = productRepository.save(product);
        return mapToResponse(updated);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        List<Variant> variants = variantRepository.findByProductId(id);
        if (orderItemRepository.existsByProductId(id)) {
            throw new RuntimeException("This product cannot be deleted because it has already been ordered. Uncheck Active to hide it from customers.");
        }

        cartItemRepository.deleteByVariantProductId(id);
        variantRepository.deleteAll(variants);
        productRepository.delete(product);
    }

    private ProductResponse mapToResponse(Product product) {
        ProductResponse response = new ProductResponse();
        response.setId(product.getId());
        response.setName(product.getName());
        response.setDescription(product.getDescription());
        response.setPrice(product.getPrice());
        response.setCategory(product.getCategory());
        response.setImageUrl(product.getImageUrl());
        response.setStock(product.getStock());
        response.setSize(product.getSize());
        response.setColor(product.getColor());
        response.setActive(product.getActive());
        response.setDiscountPercent(product.getDiscountPercent());
        response.setIsNewArrival(product.getIsNewArrival());
        return response;
    }
}
