package com.styletry.backend.config;

import com.styletry.backend.dto.request.ProductRequest;
import com.styletry.backend.dto.request.VariantRequest;
import com.styletry.backend.model.User;
import com.styletry.backend.repository.ProductRepository;
import com.styletry.backend.repository.VariantRepository;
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
    private final VariantRepository variants;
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
        if (!seedProducts) return;
        addSample("Black Top", "Black", "blackTop", "Women", "Off-the-shoulder neckline with short sleeves and a ribbed finish.", 900, 0, false);
        addSample("Cream Skirt", "Cream", "creamSkirt", "Women", "Wide pleats and a high waistband with a flared hem.", 900, 0, false);
        addSample("Classic White T-Shirt", "White", "white tshirt", "Men", "A simple crew neck with short sleeves.", 800, 0, false);
        addSample("Ruby Jumpsuit", "Red", "jumpsuit", "Women", "A sleeveless one-piece with a tie at the waist.", 2400, 0, false);
        addSample("Cobalt Skirt", "Blue", "navySkirt", "Women", "Gathered waist with a bright blue flared hem.", 1200, 20, false);
        addSample("Stone Formal Trousers", "Grey", "FormalPant", "Men", "A tapered leg with a tailored waistband.", 1800, 0, false);
        addSample("Peach Midi Dress", "Peach", "umbrella", "Women", "A soft flare with three-quarter sleeves and a dotted pattern.", 2200, 0, true);
        addSample("Rose Top", "Pink", "pinkTop", "Women", "A cropped silhouette finished with a ruffled edge.", 1000, 10, false);
        addSample("Washed Denim Jeans", "Blue", "malePant", "Men", "Straight blue denim with a faded wash.", 1900, 0, true);
        addSample("Berry Skirt", "Red", "maroonSkirt", "Women", "A deep red circle skirt with a wide waistband.", 1400, 0, true);
        addSample("Onyx Jacket", "Black", "jacket", "Men", "Zip front with a high collar and side pockets.", 2600, 15, false);
        addSample("Prism Dress", "Teal", "frock", "Women", "A sleeveless dress with contrasting panels and a full skirt.", 2800, 0, true);
    }

    private void addSample(String name, String color, String file, String category,
                           String description, double price, int discount, boolean recent) {
        String image = "/models/" + file + ".png";
        String sku = "LOCAL-" + file.replace(' ', '-');
        var existing = products.findFirstByImageUrl(image);
        if (existing.isPresent()) {
            var item = existing.get();
            if ("Local sample".equals(item.getDescription()) && name.equals(item.getName())) {
                item.setDescription(description);
            }
            return;
        }
        if (variants.existsBySku(sku)) return;
        ProductRequest product = new ProductRequest();
        product.setName(name);
        product.setCategory(category);
        product.setDescription(description);
        product.setImageUrl(image);
        product.setPrice(price);
        product.setDiscountPercent(discount);
        product.setIsNewArrival(recent);
        product.setStock(30);
        Long productId = productService.addProduct(product).getId();
        for (String size : java.util.List.of("M", "S", "L")) {
            VariantRequest variant = new VariantRequest();
            variant.setProductId(productId);
            variant.setSize(size);
            variant.setColor(color);
            variant.setSku(size.equals("M") ? sku : sku + "-" + size);
            variant.setImageUrl(image);
            variant.setPrice(price * (100 - discount) / 100);
            variant.setStockQuantity(10);
            variantService.createVariant(variant);
        }
    }
}
