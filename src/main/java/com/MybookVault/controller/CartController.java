package com.MybookVault.controller;

import com.MybookVault.entity.User;
import com.MybookVault.payload.CartDto;
import com.MybookVault.service.CartService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("api/v1/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // =============================== ADD BOOKS TO CART ==================================

    @PostMapping("/add-to-cart")
    public ResponseEntity<?> addToCart(@RequestBody Map<String, Object> payload,
                                       @AuthenticationPrincipal User user) {
        try {
            Long bookId = Long.valueOf(payload.get("bookId").toString());
            int quantity = Integer.parseInt(payload.get("quantity").toString());
            String categoryName = payload.get("categoryName").toString();

            CartDto cartDto = cartService.addToCart(user, bookId, quantity, categoryName);

            return ResponseEntity.ok(Map.of(
                    "message", "Added to cart successfully",
                    "cart", cartDto
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", e.getMessage()
            ));
        }
    }

    // ============================== GET BOOKS FROM CART =================================

    @GetMapping("/get-cart-added-books-by-user")
    public ResponseEntity<?> getCartAddedBooksByUser(@AuthenticationPrincipal User user) {

        try {
            List<CartDto> booksAddedToCartByUser = cartService.getBooksAddedToCartByUser(user);

            return ResponseEntity.ok(Map.of(
                    "message", "get cart successfully",
                    "cart", booksAddedToCartByUser
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", e.getMessage()
            ));
        }
    }

    // ============================ REMOVE BOOKS FROM CART ================================

    @DeleteMapping("/remove-from-cart")
    public ResponseEntity<Map<String, Boolean>> removeFromCart(
            @RequestParam Long bookId,
            @RequestParam String categoryName,
            @AuthenticationPrincipal User user
    ) {
        boolean removed = cartService.removeItemFromCart(bookId, categoryName, user);
        return ResponseEntity.ok(Map.of("removed", removed));
    }

    // ====================== UPDATE QUANTITY OF BOOKS FROM CART ==========================

    @PutMapping("/update-quantity")
    public ResponseEntity<Boolean> updateQuantity(
            @RequestParam Long bookId,
            @RequestParam String categoryName,
            @RequestParam int quantity,
            @AuthenticationPrincipal User user
    ) {
        boolean updated = cartService.updateQuantity(bookId, categoryName, quantity, user);
        return ResponseEntity.ok(updated);
    }
}