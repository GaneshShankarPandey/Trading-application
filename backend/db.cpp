#include "db.h"
#include "../libs/sqlite3.h"
#include <iostream>

static sqlite3* db = nullptr;

bool initDB(const std::string& path) {
    int rc = sqlite3_open(path.c_str(), &db);
    if (rc != SQLITE_OK) {
        std::cerr << "Cannot open DB: " << sqlite3_errmsg(db);
        return false;
    }
    const char* sql1 = "CREATE TABLE IF NOT EXISTS trades ("
                       "id INTEGER PRIMARY KEY AUTOINCREMENT,"
                       "symbol TEXT, type TEXT,"
                       "quantity REAL, price REAL,"
                       "timestamp TEXT);";
    const char* sql2 = "CREATE TABLE IF NOT EXISTS wallet ("
                       "id INTEGER PRIMARY KEY CHECK (id=1),"
                       "balance REAL NOT NULL DEFAULT 10000.0);";
    const char* sql3 = "INSERT OR IGNORE INTO wallet (id, balance) VALUES (1, 10000.0);";

    char* err = nullptr;
    sqlite3_exec(db, sql1, nullptr, nullptr, &err);
    sqlite3_exec(db, sql2, nullptr, nullptr, &err);
    sqlite3_exec(db, sql3, nullptr, nullptr, &err);
    return true;
}

bool insertTrade(const Trade& t) {
    std::string sql = "INSERT INTO trades (symbol, type, quantity, price, timestamp) "
                      "VALUES ('" + t.symbol + "','" + t.type + "'," +
                      std::to_string(t.quantity) + "," +
                      std::to_string(t.price) + ",'" + t.timestamp + "');";
    char* err = nullptr;
    sqlite3_exec(db, sql.c_str(), nullptr, nullptr, &err);
    return true;
}

std::vector<Trade> getAllTrades() {
    std::vector<Trade> trades;
    const char* sql = "SELECT * FROM trades ORDER BY id DESC;";
    sqlite3_exec(db, sql, [](void* data, int argc, char** argv, char**) {
        auto* v = (std::vector<Trade>*)data;
        Trade t;
        t.id = std::stoi(argv[0]);
        t.symbol = argv[1];
        t.type = argv[2];
        t.quantity = std::stod(argv[3]);
        t.price = std::stod(argv[4]);
        t.timestamp = argv[5];
        v->push_back(t);
        return 0;
    }, &trades, nullptr);
    return trades;
}

double getBalance() {
    double balance = 0.0;
    const char* sql = "SELECT balance FROM wallet WHERE id=1;";
    sqlite3_exec(db, sql, [](void* data, int, char** argv, char**) {
        *(double*)data = std::stod(argv[0]);
        return 0;
    }, &balance, nullptr);
    return balance;
}

bool addMoney(double amount) {
    std::string sql = "UPDATE wallet SET balance = balance + " + 
                      std::to_string(amount) + " WHERE id=1;";
    char* err = nullptr;
    sqlite3_exec(db, sql.c_str(), nullptr, nullptr, &err);
    return true;
}

bool deductMoney(double amount) {
    std::string sql = "UPDATE wallet SET balance = balance - " + 
                      std::to_string(amount) + " WHERE id=1;";
    char* err = nullptr;
    sqlite3_exec(db, sql.c_str(), nullptr, nullptr, &err);
    return true;
}