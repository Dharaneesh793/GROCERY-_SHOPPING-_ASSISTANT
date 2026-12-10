/*
 * member1_grocery.c
 * Team Member 1 Individual Module: Grocery Product Display and Management
 * Standalone C program to demonstrate loading, displaying, and searching products.
 */

#include <stdio.h>

#define MAX_PRODUCTS 20

struct Product {
    int id;
    char name[40];
    char unit[20];
    float price;
};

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

int findProductById(struct Product products[], int productCount, int searchId) {
    int i;

    for (i = 0; i < productCount; i++) {
        if (products[i].id == searchId) {
            return i;
        }
    }

    return -1;
}

int main(void) {
    struct Product products[MAX_PRODUCTS];
    int productCount;
    int searchId;
    int index;

    productCount = loadProducts(products);
    displayProducts(products, productCount);

    printf("\nEnter a Product ID to search: ");
    if (scanf("%d", &searchId) != 1) {
        printf("Invalid input!\n");
        return 1;
    }

    index = findProductById(products, productCount, searchId);
    if (index != -1) {
        printf("Product Found: %s (%s) - Rs. %.2f\n",
               products[index].name,
               products[index].unit,
               products[index].price);
    } else {
        printf("Product ID %d not found in catalog.\n", searchId);
    }

    return 0;
}
