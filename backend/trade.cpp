#include "trade.h"
#include <string>

Trade makeTrade(int id, std::string symbol, std::string type, 
                double quantity, double price, std::string timestamp) {
    Trade t;
    t.id = id;
    t.symbol = symbol;
    t.type = type;
    t.quantity = quantity;
    t.price = price;
    t.timestamp = timestamp;
    return t;
}