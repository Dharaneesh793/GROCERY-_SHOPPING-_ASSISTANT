/*
 * billing.h
 * Module 3: Billing and Total Calculation
 * Header file containing the Bill structure and billing function declarations.
 */

#ifndef BILLING_H
#define BILLING_H

#include "cart.h"

/* Structure to store billing calculation results */
struct Bill {
    float subtotal;
    float discountPercent;
    float discountAmount;
    float finalTotal;
    int totalItems;
};

/* Function declarations for Member 3 module */
float calculateSubtotal(struct CartItem cart[], int cartCount);
float calculateDiscountPercent(float subtotal);
struct Bill generateBill(struct CartItem cart[], int cartCount);
void displayBillSummary(struct Bill bill);

#endif
