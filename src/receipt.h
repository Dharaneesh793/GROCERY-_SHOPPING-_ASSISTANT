/*
 * receipt.h
 * Module 4: Receipt Generation and Main Program Integration
 * Header file containing welcome, menu, receipt, and exit declarations.
 */

#ifndef RECEIPT_H
#define RECEIPT_H

#include "cart.h"
#include "billing.h"

/* Function declarations for Member 4 module */
void displayWelcomeScreen(void);
void displayMainMenu(void);
void printReceipt(struct CartItem cart[], int cartCount, struct Bill bill, int billNumber);
void displayExitMessage(void);

#endif
