package com.styletry.backend.config;

import com.styletry.backend.dto.request.ProductRequest;
import com.styletry.backend.dto.request.VariantRequest;
import com.styletry.backend.model.User;
import com.styletry.backend.repository.ProductRepository;
import com.styletry.backend.repository.UserRepository;
import com.styletry.backend.service.ProductService;
import com.styletry.backend.service.VariantService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("local")
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final ProductRepository products;
    private final ProductService productService;
    private final VariantService variantService;

    @Value("${ADMIN_EMAIL:}") private String email;
    @Value("${ADMIN_PASSWORD:}") private String password;
    @Value("${SEED_PRODUCTS:false}") private boolean seedProducts;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String address = email.trim().toLowerCase(java.util.Locale.ROOT);
        if (!address.isEmpty() && !password.isBlank() && !users.existsByEmail(address)) {
            User admin = new User();
            admin.setFullName("Local Admin");
            admin.setEmail(address);
            admin.setPassword(encoder.encode(password));
            admin.setRole("ADMIN");
            users.save(admin);
        }
        if (seedProducts && products.count() == 0) {
            addSample("Black Top", "Black", "blackTop");
            addSample("Cream Skirt", "Cream", "creamSkirt");
        }
    }

    private void addSample(String name, String color, String file) {
        String image = "/models/" + file + ".png";
        ProductRequest product = new ProductRequest();
        product.setName(name);
        product.setCategory("Women");
        product.setDescription("Local sample");
        product.setImageUrl(image);
        product.setPrice(900.0);
        product.setStock(50);
        VariantRequest variant = new VariantRequest();
        variant.setProductId(productService.addProduct(product).getId());
        variant.setSize("M");
        variant.setColor(color);
        variant.setSku("LOCAL-" + file);
        variant.setImageUrl(image);
        variant.setPrice(product.getPrice());
        variant.setStockQuantity(product.getStock());
        variantService.createVariant(variant);
    }
}
