/*
 * grocery.h
 * Module 1: Grocery Product Display and Management
 * Header file containing the Product structure and function declarations.
 */

#ifndef GROCERY_H
#define GROCERY_H

#define MAX_PRODUCTS 20

/* Structure to store details of a single grocery product */
struct Product {
    int id;
    char name[40];
    char unit[20];
    float price;
};

/* Function declarations for Member 1 module */
int loadProducts(struct Product products[]);
void displayProducts(struct Product products[], int productCount);
int findProductById(struct Product products[], int productCount, int searchId);

#endif
