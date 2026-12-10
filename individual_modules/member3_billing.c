/*
 * member3_billing.c
 * Team Member 3 Individual Module: Billing and Total Calculation
 * Standalone C program to demonstrate subtotal, discount, and final bill calculation.
 */

#include <stdio.h>

struct CartItem {
    int productId;
    char name[40];
    char unit[20];
    float price;
    int quantity;
    float itemTotal;
};

struct Bill {
    float subtotal;
    float discountPercent;
    float discountAmount;
    float finalTotal;
    int totalItems;
};

float calculateSubtotal(struct CartItem cart[], int cartCount) {
    int i;
    float subtotal = 0.0f;

    for (i = 0; i < cartCount; i++) {
        cart[i].itemTotal = cart[i].price * cart[i].quantity;
        subtotal = subtotal + cart[i].itemTotal;
    }

    return subtotal;
}

float calculateDiscountPercent(float subtotal) {
    if (subtotal >= 1000.0f) {
        return 10.0f;
    } else if (subtotal >= 500.0f) {
        return 5.0f;
    } else {
        return 0.0f;
    }
}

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
}

int main(void) {
    struct CartItem sampleCart[3] = {
        {101, "Basmati Rice", "1 kg", 120.00f, 3, 360.00f},
        {103, "Toor Dal", "1 kg", 150.00f, 2, 300.00f},
        {112, "Coffee Powder", "200 g", 180.00f, 2, 360.00f}
    };
    struct Bill bill;

    printf("=== Member 3 Module Demo: Billing Calculation ===\n");
    bill = generateBill(sampleCart, 3);
    displayBillSummary(bill);

    return 0;
}
