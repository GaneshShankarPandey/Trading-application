#pragma once
#include <string>

struct Trade {
    int id;
    std::string symbol;
    std::string type;
    double quantity;
    double price;
    std::string timestamp;
};