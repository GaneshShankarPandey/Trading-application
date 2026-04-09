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
    const char* sql = "CREATE TABLE IF NOT EXISTS trades ("
                      "id INTEGER PRIMARY KEY AUTOINCREMENT,"
                      "symbol TEXT, type TEXT,"
                      "quantity REAL, price REAL,"
                      "timestamp TEXT);";
    char* err = nullptr;
    sqlite3_exec(db, sql, nullptr, nullptr, &err);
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
    const char* sql = "SELECT * FROM trades;";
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