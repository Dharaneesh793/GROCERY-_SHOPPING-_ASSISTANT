/*
 * grocery.c
 * Module 1: Grocery Product Display and Management
 * Implements product loading, display, and ID lookup functions.
 */

#include <stdio.h>
#include "grocery.h"

/* Loads 16 everyday grocery products into the products array */
int loadProducts(struct Product products[]) {
    int i;
    int count = 16;

    struct Product defaultProducts[16] = {
        {101, "Basmati Rice",       "1 kg",    120.00f},
        {102, "Wheat Flour (Atta)", "1 kg",     55.00f},
        {103, "Toor Dal",           "1 kg",    150.00f},
        {104, "Sunflower Oil",      "1 litre", 140.00f},
        {105, "Sugar",              "1 kg",     45.00f},
        {106, "Iodized Salt",       "1 kg",     25.00f},
        {107, "Fresh Milk",         "1 litre",  60.00f},
        {108, "Farm Eggs",          "1 dozen",  78.00f},
        {109, "Whole Wheat Bread",  "1 pack",   40.00f},
        {110, "Butter",             "100 g",    58.00f},
        {111, "Tea Powder",         "250 g",   130.00f},
        {112, "Coffee Powder",      "200 g",   180.00f},
        {113, "Onions",             "1 kg",     40.00f},
        {114, "Tomatoes",           "1 kg",     35.00f},
        {115, "Potatoes",           "1 kg",     30.00f},
        {116, "Bath Soap",          "1 piece",  38.00f}
    };

    for (i = 0; i < count; i++) {
        products[i] = defaultProducts[i];
    }

    return count;
}

/* Displays all available grocery products in a formatted table */
void displayProducts(struct Product products[], int productCount) {
    int i;

    printf("\n====================================================================\n");
    printf("                     AVAILABLE GROCERY PRODUCTS                     \n");
    printf("====================================================================\n");
    printf("%-6s %-24s %-12s %12s\n", "ID", "Product Name", "Unit", "Price (Rs.)");
    printf("--------------------------------------------------------------------\n");

    for (i = 0; i < productCount; i++) {
        printf("%-6d %-24s %-12s %12.2f\n",
               products[i].id,
               products[i].name,
               products[i].unit,
               products[i].price);
    }

    printf("====================================================================\n");
}

/* Searches for a product by its ID; returns index if found, else -1 */
int findProductById(struct Product products[], int productCount, int searchId) {
    int i;

    for (i = 0; i < productCount; i++) {
        if (products[i].id == searchId) {
            return i;
        }
    }

    return -1;
}
