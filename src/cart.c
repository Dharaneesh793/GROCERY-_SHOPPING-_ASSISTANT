/*
 * cart.c
 * Module 2: Shopping Cart and Product Selection
 * Implements adding, viewing, updating, and removing cart items.
 */

#include <stdio.h>
#include <string.h>
#include "cart.h"

/* Helper function to find a product inside the cart by product ID */
int findCartItemById(struct CartItem cart[], int cartCount, int searchId) {
    int i;

    for (i = 0; i < cartCount; i++) {
        if (cart[i].productId == searchId) {
            return i;
        }
    }

    return -1;
}

/* Adds a selected grocery product to the shopping cart */
int addToCart(struct CartItem cart[], int cartCount, struct Product products[], int productCount) {
    int productId;
    int quantity;
    int productIndex;
    int cartIndex;
    int addMore = 1;

    while (addMore == 1) {
        displayProducts(products, productCount);

        printf("\nEnter Product ID to add to cart: ");
        if (scanf("%d", &productId) != 1) {
            while (getchar() != '\n');
            printf("Invalid input! Please enter a numeric Product ID.\n");
            return cartCount;
        }

        productIndex = findProductById(products, productCount, productId);
        if (productIndex == -1) {
            printf("Invalid Product ID! No product found with ID %d.\n", productId);
            return cartCount;
        }

        printf("Selected: %s (%s) - Rs. %.2f\n",
               products[productIndex].name,
               products[productIndex].unit,
               products[productIndex].price);

        printf("Enter quantity (1 to 100): ");
        if (scanf("%d", &quantity) != 1) {
            while (getchar() != '\n');
            printf("Invalid input! Quantity must be a whole number.\n");
            return cartCount;
        }

        if (quantity <= 0 || quantity > 100) {
            printf("Invalid quantity! Please enter a quantity between 1 and 100.\n");
            return cartCount;
        }

        cartIndex = findCartItemById(cart, cartCount, productId);
        if (cartIndex != -1) {
            /* Product is already in cart, so increase its quantity */
            cart[cartIndex].quantity = cart[cartIndex].quantity + quantity;
            cart[cartIndex].itemTotal = cart[cartIndex].price * cart[cartIndex].quantity;
            printf("Updated '%s' quantity in cart to %d.\n",
                   cart[cartIndex].name,
                   cart[cartIndex].quantity);
        } else {
            if (cartCount >= MAX_CART_ITEMS) {
                printf("Shopping cart is full! Maximum %d different items allowed.\n", MAX_CART_ITEMS);
                return cartCount;
            }

            /* Add new product entry to cart */
            cart[cartCount].productId = products[productIndex].id;
            strcpy(cart[cartCount].name, products[productIndex].name);
            strcpy(cart[cartCount].unit, products[productIndex].unit);
            cart[cartCount].price = products[productIndex].price;
            cart[cartCount].quantity = quantity;
            cart[cartCount].itemTotal = products[productIndex].price * quantity;
            cartCount++;

            printf("Added %d x %s to your shopping cart.\n",
                   quantity,
                   products[productIndex].name);
        }

        printf("\nDo you want to add another product? (1 = Yes, 0 = No): ");
        if (scanf("%d", &addMore) != 1) {
            while (getchar() != '\n');
            addMore = 0;
        }
    }

    return cartCount;
}

/* Displays all items currently in the shopping cart */
void viewCart(struct CartItem cart[], int cartCount) {
    int i;
    float runningTotal = 0.0f;

    if (cartCount == 0) {
        printf("\nYour shopping cart is empty.\n");
        return;
    }

    printf("\n==============================================================================\n");
    printf("                              YOUR SHOPPING CART                              \n");
    printf("==============================================================================\n");
    printf("%-6s %-22s %-10s %10s %6s %14s\n",
           "ID", "Product Name", "Unit", "Price(Rs.)", "Qty", "Total(Rs.)");
    printf("------------------------------------------------------------------------------\n");

    for (i = 0; i < cartCount; i++) {
        printf("%-6d %-22s %-10s %10.2f %6d %14.2f\n",
               cart[i].productId,
               cart[i].name,
               cart[i].unit,
               cart[i].price,
               cart[i].quantity,
               cart[i].itemTotal);
        runningTotal = runningTotal + cart[i].itemTotal;
    }

    printf("------------------------------------------------------------------------------\n");
    printf("Cart Subtotal: Rs. %.2f\n", runningTotal);
    printf("==============================================================================\n");
}

/* Updates the quantity of an existing product in the cart */
int updateCartQuantity(struct CartItem cart[], int cartCount) {
    int productId;
    int newQuantity;
    int cartIndex;

    if (cartCount == 0) {
        printf("\nYour shopping cart is empty. Nothing to update.\n");
        return cartCount;
    }

    viewCart(cart, cartCount);

    printf("\nEnter Product ID to update quantity: ");
    if (scanf("%d", &productId) != 1) {
        while (getchar() != '\n');
        printf("Invalid input! Please enter a numeric Product ID.\n");
        return cartCount;
    }

    cartIndex = findCartItemById(cart, cartCount, productId);
    if (cartIndex == -1) {
        printf("Product ID %d is not in your shopping cart.\n", productId);
        return cartCount;
    }

    printf("Current quantity of '%s' is %d.\n",
           cart[cartIndex].name,
           cart[cartIndex].quantity);

    printf("Enter new quantity (1 to 100): ");
    if (scanf("%d", &newQuantity) != 1) {
        while (getchar() != '\n');
        printf("Invalid input! Quantity must be a whole number.\n");
        return cartCount;
    }

    if (newQuantity <= 0 || newQuantity > 100) {
        printf("Invalid quantity! Enter 1 to 100 (use Remove option to delete an item).\n");
        return cartCount;
    }

    cart[cartIndex].quantity = newQuantity;
    cart[cartIndex].itemTotal = cart[cartIndex].price * newQuantity;

    printf("Updated '%s' quantity to %d (New Item Total: Rs. %.2f).\n",
           cart[cartIndex].name,
           cart[cartIndex].quantity,
           cart[cartIndex].itemTotal);

    return cartCount;
}

/* Removes a product from the shopping cart */
int removeFromCart(struct CartItem cart[], int cartCount) {
    int productId;
    int cartIndex;
    int i;

    if (cartCount == 0) {
        printf("\nYour shopping cart is empty. Nothing to remove.\n");
        return cartCount;
    }

    viewCart(cart, cartCount);

    printf("\nEnter Product ID to remove from cart: ");
    if (scanf("%d", &productId) != 1) {
        while (getchar() != '\n');
        printf("Invalid input! Please enter a numeric Product ID.\n");
        return cartCount;
    }

    cartIndex = findCartItemById(cart, cartCount, productId);
    if (cartIndex == -1) {
        printf("Product ID %d is not in your shopping cart.\n", productId);
        return cartCount;
    }

    printf("Removed '%s' from your shopping cart.\n", cart[cartIndex].name);

    /* Shift remaining items one position to the left */
    for (i = cartIndex; i < cartCount - 1; i++) {
        cart[i] = cart[i + 1];
    }

    cartCount--;
    return cartCount;
}
