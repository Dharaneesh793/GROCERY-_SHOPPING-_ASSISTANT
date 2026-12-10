/*
 * billing.c
 * Module 3: Billing and Total Calculation
 * Implements subtotal, discount, and final payable amount calculations.
 */

#include <stdio.h>
#include "billing.h"

/* Calculates the subtotal of all items in the shopping cart */
float calculateSubtotal(struct CartItem cart[], int cartCount) {
    int i;
    float subtotal = 0.0f;

    for (i = 0; i < cartCount; i++) {
        cart[i].itemTotal = cart[i].price * cart[i].quantity;
        subtotal = subtotal + cart[i].itemTotal;
    }

    return subtotal;
}

/* Determines discount percentage based on subtotal amount */
float calculateDiscountPercent(float subtotal) {
    if (subtotal >= 1000.0f) {
        return 10.0f;  /* 10% discount for purchases of Rs. 1000 or more */
    } else if (subtotal >= 500.0f) {
        return 5.0f;   /* 5% discount for purchases of Rs. 500 to Rs. 999.99 */
    } else {
        return 0.0f;   /* No discount below Rs. 500 */
    }
}

/* Computes complete bill details and returns a Bill structure */
struct Bill generateBill(struct CartItem cart[], int cartCount) {
    struct Bill bill;
    int i;

    bill.totalItems = 0;
    for (i = 0; i < cartCount; i++) {
        bill.totalItems = bill.totalItems + cart[i].quantity;
    }

    bill.subtotal = calculateSubtotal(cart, cartCount);
    bill.discountPercent = calculateDiscountPercent(bill.subtotal);
    bill.discountAmount = (bill.subtotal * bill.discountPercent) / 100.0f;
    bill.finalTotal = bill.subtotal - bill.discountAmount;

    return bill;
}

/* Displays the calculated bill summary */
void displayBillSummary(struct Bill bill) {
    printf("\n==================================================\n");
    printf("                   BILL SUMMARY                   \n");
    printf("==================================================\n");
    printf("Total Item Quantity : %d\n", bill.totalItems);
    printf("Subtotal            : Rs. %.2f\n", bill.subtotal);
    printf("Discount Applied    : %.0f%%\n", bill.discountPercent);
    printf("Discount Amount     : - Rs. %.2f\n", bill.discountAmount);
    printf("--------------------------------------------------\n");
    printf("Final Payable Total : Rs. %.2f\n", bill.finalTotal);
    printf("==================================================\n");

    if (bill.discountPercent == 0.0f && bill.subtotal > 0.0f) {
        printf("Tip: Shop for Rs. %.2f more to unlock a 5%% discount!\n",
               500.0f - bill.subtotal);
    } else if (bill.discountPercent == 5.0f) {
        printf("Tip: Shop for Rs. %.2f more to unlock a 10%% discount!\n",
               1000.0f - bill.subtotal);
    }
}
