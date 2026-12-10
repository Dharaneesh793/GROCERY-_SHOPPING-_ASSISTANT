/*
 * cart.h
 * Module 2: Shopping Cart and Product Selection
 * Header file containing the CartItem structure and cart function declarations.
 */

#ifndef CART_H
#define CART_H

#include "grocery.h"

#define MAX_CART_ITEMS 30

/* Structure to store a single item added to the shopping cart */
struct CartItem {
    int productId;
    char name[40];
    char unit[20];
    float price;
    int quantity;
    float itemTotal;
};

/* Function declarations for Member 2 module */
int addToCart(struct CartItem cart[], int cartCount, struct Product products[], int productCount);
void viewCart(struct CartItem cart[], int cartCount);
int updateCartQuantity(struct CartItem cart[], int cartCount);
int removeFromCart(struct CartItem cart[], int cartCount);

#endif
