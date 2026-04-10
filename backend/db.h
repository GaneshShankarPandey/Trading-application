#pragma once
#include "trade.h"
#include <vector>
#include <string>

bool initDB(const std::string& path);
bool insertTrade(const Trade& t);
std::vector<Trade> getAllTrades();
double getBalance();
bool addMoney(double amount);
bool deductMoney(double amount);