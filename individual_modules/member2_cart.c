/*
 * member2_cart.c
 * Team Member 2 Individual Module: Shopping Cart and Product Selection
 * Standalone C program to demonstrate adding, viewing, updating, and removing cart items.
 */

#include <stdio.h>
#include <string.h>

#define MAX_PRODUCTS 5
#define MAX_CART_ITEMS 30

struct Product {
    int id;
    char name[40];
    char unit[20];
    float price;
};

struct CartItem {
    int productId;
    char name[40];
    char unit[20];
    float price;
    int quantity;
    float itemTotal;
};

int findProductById(struct Product products[], int productCount, int searchId) {
    int i;
    for (i = 0; i < productCount; i++) {
        if (products[i].id == searchId) {
            return i;
        }
    }
    return -1;
}

int findCartItemById(struct CartItem cart[], int cartCount, int searchId) {
    int i;
    for (i = 0; i < cartCount; i++) {
        if (cart[i].productId == searchId) {
            return i;
        }
    }
    return -1;
}

void viewCart(struct CartItem cart[], int cartCount) {
    int i;
    float runningTotal = 0.0f;

    if (cartCount == 0) {
        printf("\nYour shopping cart is empty.\n");
        return;
    }

    printf("\n==================== YOUR SHOPPING CART ====================\n");
    printf("%-6s %-22s %-10s %9s %5s %10s\n",
           "ID", "Product Name", "Unit", "Price", "Qty", "Total");
    printf("------------------------------------------------------------\n");

    for (i = 0; i < cartCount; i++) {
        printf("%-6d %-22s %-10s %9.2f %5d %10.2f\n",
               cart[i].productId,
               cart[i].name,
               cart[i].unit,
               cart[i].price,
               cart[i].quantity,
               cart[i].itemTotal);
        runningTotal = runningTotal + cart[i].itemTotal;
    }

    printf("------------------------------------------------------------\n");
    printf("Cart Subtotal: Rs. %.2f\n", runningTotal);
}

int addToCart(struct CartItem cart[], int cartCount, struct Product products[], int productCount) {
    int id, qty, pIndex, cIndex;

    printf("\nEnter Product ID (101-105): ");
    if (scanf("%d", &id) != 1) {
        while (getchar() != '\n');
        printf("Invalid input!\n");
        return cartCount;
    }

    pIndex = findProductById(products, productCount, id);
    if (pIndex == -1) {
        printf("Invalid Product ID!\n");
        return cartCount;
    }

    printf("Enter quantity (1-100): ");
    if (scanf("%d", &qty) != 1 || qty <= 0 || qty > 100) {
        while (getchar() != '\n');
        printf("Invalid quantity!\n");
        return cartCount;
    }

    cIndex = findCartItemById(cart, cartCount, id);
    if (cIndex != -1) {
        cart[cIndex].quantity += qty;
        cart[cIndex].itemTotal = cart[cIndex].price * cart[cIndex].quantity;
    } else {
        cart[cartCount].productId = products[pIndex].id;
        strcpy(cart[cartCount].name, products[pIndex].name);
        strcpy(cart[cartCount].unit, products[pIndex].unit);
        cart[cartCount].price = products[pIndex].price;
        cart[cartCount].quantity = qty;
        cart[cartCount].itemTotal = products[pIndex].price * qty;
        cartCount++;
    }

    printf("Product added to cart.\n");
    return cartCount;
}

int updateCartQuantity(struct CartItem cart[], int cartCount) {
    int id, newQty, cIndex;

    if (cartCount == 0) {
        printf("\nCart is empty.\n");
        return cartCount;
    }

    printf("Enter Product ID to update: ");
    if (scanf("%d", &id) != 1) {
        while (getchar() != '\n');
        return cartCount;
    }

    cIndex = findCartItemById(cart, cartCount, id);
    if (cIndex == -1) {
        printf("Product not found in cart.\n");
        return cartCount;
    }

    printf("Enter new quantity (1-100): ");
    if (scanf("%d", &newQty) != 1 || newQty <= 0 || newQty > 100) {
        while (getchar() != '\n');
        printf("Invalid quantity!\n");
        return cartCount;
    }

    cart[cIndex].quantity = newQty;
    cart[cIndex].itemTotal = cart[cIndex].price * newQty;
    printf("Quantity updated.\n");
    return cartCount;
}

int removeFromCart(struct CartItem cart[], int cartCount) {
    int id, cIndex, i;

    if (cartCount == 0) {
        printf("\nCart is empty.\n");
        return cartCount;
    }

    printf("Enter Product ID to remove: ");
    if (scanf("%d", &id) != 1) {
        while (getchar() != '\n');
        return cartCount;
    }

    cIndex = findCartItemById(cart, cartCount, id);
    if (cIndex == -1) {
        printf("Product not found in cart.\n");
        return cartCount;
    }

    for (i = cIndex; i < cartCount - 1; i++) {
        cart[i] = cart[i + 1];
    }
    cartCount--;
    printf("Item removed from cart.\n");
    return cartCount;
}

int main(void) {
    struct Product sampleProducts[MAX_PRODUCTS] = {
        {101, "Basmati Rice", "1 kg", 120.00f},
        {102, "Wheat Flour (Atta)", "1 kg", 55.00f},
        {103, "Toor Dal", "1 kg", 150.00f},
        {104, "Sunflower Oil", "1 litre", 140.00f},
        {105, "Sugar", "1 kg", 45.00f}
    };
    struct CartItem cart[MAX_CART_ITEMS];
    int cartCount = 0;
    int choice = 0;

    printf("=== Member 2 Module Demo: Shopping Cart ===\n");
    while (choice != 5) {
        printf("\n1. Add Item  2. View Cart  3. Update Qty  4. Remove Item  5. Exit\n");
        printf("Choice: ");
        if (scanf("%d", &choice) != 1) {
            while (getchar() != '\n');
            choice = 0;
        }

        if (choice == 1) {
            cartCount = addToCart(cart, cartCount, sampleProducts, MAX_PRODUCTS);
        } else if (choice == 2) {
            viewCart(cart, cartCount);
        } else if (choice == 3) {
            cartCount = updateCartQuantity(cart, cartCount);
        } else if (choice == 4) {
            cartCount = removeFromCart(cart, cartCount);
        }
    }

    return 0;
}
