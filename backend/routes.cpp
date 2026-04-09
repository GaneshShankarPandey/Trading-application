#include "routes.h"
#include "db.h"
#include <sstream>

std::string getValue(const std::string& body, const std::string& key) {
    std::string search = "\"" + key + "\":";
    size_t pos = body.find(search);
    if (pos == std::string::npos) return "";
    pos += search.size();
    if (body[pos] == '"') {
        pos++;
        size_t end = body.find('"', pos);
        return body.substr(pos, end - pos);
    } else {
        size_t end = body.find_first_of(",}", pos);
        return body.substr(pos, end - pos);
    }
}

void registerRoutes(httplib::Server& svr) {

    svr.Get("/trades", [](const httplib::Request&, httplib::Response& res) {
        auto trades = getAllTrades();
        std::ostringstream json;
        json << "[";
        for (size_t i = 0; i < trades.size(); i++) {
            auto& t = trades[i];
            json << "{\"id\":" << t.id
                 << ",\"symbol\":\"" << t.symbol << "\""
                 << ",\"type\":\"" << t.type << "\""
                 << ",\"quantity\":" << t.quantity
                 << ",\"price\":" << t.price
                 << ",\"timestamp\":\"" << t.timestamp << "\"}";
            if (i < trades.size() - 1) json << ",";
        }
        json << "]";
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_content(json.str(), "application/json");
    });

    svr.Post("/trades", [](const httplib::Request& req, httplib::Response& res) {
        Trade t;
        t.symbol = getValue(req.body, "symbol");
        t.type = getValue(req.body, "type");
        t.quantity = std::stod(getValue(req.body, "quantity"));
        t.price = std::stod(getValue(req.body, "price"));
        t.timestamp = getValue(req.body, "timestamp");
        insertTrade(t);
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_content("{\"status\":\"ok\"}", "application/json");
    });

    svr.Options("/trades", [](const httplib::Request&, httplib::Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        res.set_header("Access-Control-Allow-Headers", "Content-Type");
        res.set_content("", "text/plain");
    });
}