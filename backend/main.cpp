#include "../libs/httplib.h"
#include "routes.h"
#include "db.h"

int main() {
    initDB("../database/trade.db");
    
    httplib::Server svr;
    registerRoutes(svr);
    
    std::cout << "Server running on http://localhost:8080\n";
    svr.listen("0.0.0.0", 8080);
    
    return 0;
}