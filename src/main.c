/*
 * main.c
 * Module 4: Main Program Integration
 * Connects all four team modules into one complete menu-driven application.
 */

#include <stdio.h>
#include "grocery.h"
#include "cart.h"
#include "billing.h"
#include "receipt.h"

int main(void) {
    struct Product products[MAX_PRODUCTS];
    struct CartItem cart[MAX_CART_ITEMS];
    struct Bill finalBill;

    int productCount;
    int cartCount = 0;
    int choice = 0;
    int billNumber = 1;
    int running = 1;

    /* Load the grocery catalog at startup */
    productCount = loadProducts(products);

    /* Show welcome screen */
    displayWelcomeScreen();

    /* Main menu loop */
    while (running == 1) {
        displayMainMenu();

        if (scanf("%d", &choice) != 1) {
            while (getchar() != '\n');
            printf("\nInvalid input! Please enter a number between 1 and 8.\n");
            continue;
        }

        switch (choice) {
            case 1:
                displayProducts(products, productCount);
                break;

            case 2:
                cartCount = addToCart(cart, cartCount, products, productCount);
                break;

            case 3:
                viewCart(cart, cartCount);
                break;

            case 4:
                cartCount = updateCartQuantity(cart, cartCount);
                break;

            case 5:
                cartCount = removeFromCart(cart, cartCount);
                break;

            case 6:
                if (cartCount == 0) {
                    printf("\nYour shopping cart is empty. Add products first to view the bill.\n");
                } else {
                    finalBill = generateBill(cart, cartCount);
                    displayBillSummary(finalBill);
                }
                break;

            case 7:
                if (cartCount == 0) {
                    printf("\nYour shopping cart is empty. Cannot generate a receipt.\n");
                } else {
                    finalBill = generateBill(cart, cartCount);
                    printReceipt(cart, cartCount, finalBill, billNumber);
                    billNumber++;
                    cartCount = 0; /* Clear cart after successful checkout */
                    printf("Checkout complete! Your cart is now cleared for a new order.\n");
                }
                break;

            case 8:
                displayExitMessage();
                running = 0;
                break;

            default:
                printf("\nInvalid choice! Please select a valid option (1 to 8).\n");
                break;
        }
    }

    return 0;
}
