/*
 * receipt.c
 * Module 4: Receipt Generation and Main Program Integration
 * Implements welcome screen, menu display, formatted receipt, and exit screen.
 */

#include <stdio.h>
#include "receipt.h"

/* Displays the welcome banner when the program starts */
void displayWelcomeScreen(void) {
    printf("====================================================================\n");
    printf("               WELCOME TO GROCERY SHOPPING ASSISTANT                \n");
    printf("====================================================================\n");
    printf("  Fresh Groceries | Affordable Prices | Smart Discount Offers       \n");
    printf("  * 5%% Discount on bills of Rs. 500 or above                        \n");
    printf("  * 10%% Discount on bills of Rs. 1000 or above                      \n");
    printf("====================================================================\n");
}

/* Displays the main menu options */
void displayMainMenu(void) {
    printf("\n------------------------- MAIN MENU -------------------------\n");
    printf("  1. View Available Grocery Products\n");
    printf("  2. Add Product to Shopping Cart\n");
    printf("  3. View Shopping Cart\n");
    printf("  4. Update Product Quantity in Cart\n");
    printf("  5. Remove Product from Cart\n");
    printf("  6. View Bill Summary\n");
    printf("  7. Generate Final Receipt & Checkout\n");
    printf("  8. Exit\n");
    printf("-------------------------------------------------------------\n");
    printf("Enter your choice (1-8): ");
}

/* Prints a formatted customer shopping receipt */
void printReceipt(struct CartItem cart[], int cartCount, struct Bill bill, int billNumber) {
    int i;

    printf("\n\n");
    printf("====================================================================\n");
    printf("                     GROCERY SHOPPING ASSISTANT                     \n");
    printf("                        OFFICIAL CASH RECEIPT                       \n");
    printf("====================================================================\n");
    printf("Receipt No. : GSA-%04d\n", billNumber);
    printf("--------------------------------------------------------------------\n");
    printf("%-4s %-22s %-9s %9s %5s %12s\n",
           "No.", "Item Name", "Unit", "Rate(Rs.)", "Qty", "Amount(Rs.)");
    printf("--------------------------------------------------------------------\n");

    for (i = 0; i < cartCount; i++) {
        printf("%-4d %-22s %-9s %9.2f %5d %12.2f\n",
               i + 1,
               cart[i].name,
               cart[i].unit,
               cart[i].price,
               cart[i].quantity,
               cart[i].itemTotal);
    }

    printf("--------------------------------------------------------------------\n");
    printf("%-48s %5d\n", "Total Items Purchased:", bill.totalItems);
    printf("%-48s Rs. %10.2f\n", "Subtotal:", bill.subtotal);
    printf("%-38s (%2.0f%%)   - Rs. %10.2f\n",
           "Discount:", bill.discountPercent, bill.discountAmount);
    printf("====================================================================\n");
    printf("%-48s Rs. %10.2f\n", "FINAL PAYABLE AMOUNT:", bill.finalTotal);
    printf("====================================================================\n");
    printf("            Thank you for shopping with us! Visit again!            \n");
    printf("====================================================================\n\n");
}

/* Displays a polite exit message when the user quits */
void displayExitMessage(void) {
    printf("\n====================================================================\n");
    printf("      Thank you for using the Grocery Shopping Assistant!           \n");
    printf("      Have a wonderful day ahead!                                   \n");
    printf("====================================================================\n");
}
