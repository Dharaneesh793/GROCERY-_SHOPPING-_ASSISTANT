/*
 * member4_receipt.c
 * Team Member 4 Individual Module: Receipt Generation and Interface Screens
 * Standalone C program to demonstrate welcome screen, menu, receipt, and exit screens.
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

void displayWelcomeScreen(void) {
    printf("====================================================================\n");
    printf("               WELCOME TO GROCERY SHOPPING ASSISTANT                \n");
    printf("====================================================================\n");
    printf("  Fresh Groceries | Affordable Prices | Smart Discount Offers       \n");
    printf("  * 5%% Discount on bills of Rs. 500 or above                        \n");
    printf("  * 10%% Discount on bills of Rs. 1000 or above                      \n");
    printf("====================================================================\n");
}

void printReceipt(struct CartItem cart[], int cartCount, struct Bill bill, int billNumber) {
    int i;

    printf("\n====================================================================\n");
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

void displayExitMessage(void) {
    printf("\n====================================================================\n");
    printf("      Thank you for using the Grocery Shopping Assistant!           \n");
    printf("      Have a wonderful day ahead!                                   \n");
    printf("====================================================================\n");
}

int main(void) {
    struct CartItem sampleCart[2] = {
        {101, "Basmati Rice", "1 kg", 120.00f, 3, 360.00f},
        {104, "Sunflower Oil", "1 litre", 140.00f, 2, 280.00f}
    };
    struct Bill sampleBill = {640.00f, 5.0f, 32.00f, 608.00f, 5};

    displayWelcomeScreen();
    printReceipt(sampleCart, 2, sampleBill, 1);
    displayExitMessage();

    return 0;
}
