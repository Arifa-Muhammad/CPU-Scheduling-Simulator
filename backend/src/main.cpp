#include "controllers/ScheduleController.hpp"
#include "services/SimulationService.hpp"

#include <cstdlib>
#include <httplib.h>
#include <iostream>
#include <nlohmann/json.hpp>
#include <string>

int main(int argc, char* argv[]) {
    int port = 8080;
    const char* envPort = std::getenv("PORT");
    if (envPort != nullptr && std::string(envPort).size() > 0) {
        try {
            port = std::stoi(envPort);
        } catch (...) {
            port = 8080;
        }
    }
    if (argc > 1) {
        try {
            port = std::stoi(argv[1]);
        } catch (...) {
            std::cerr << "Invalid port argument '" << argv[1] << "', using 8080.\n";
            port = 8080;
        }
    }

    scheduler::SimulationService service;
    scheduler::ScheduleController controller(service);

    httplib::Server server;
    controller.registerRoutes(server);

    server.set_exception_handler([](const httplib::Request&, httplib::Response& res, std::exception_ptr ep) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.status = 500;
        std::string message = "Internal server error.";
        try {
            if (ep) {
                std::rethrow_exception(ep);
            }
        } catch (const std::exception& ex) {
            message = ex.what();
        } catch (...) {
        }
        nlohmann::json err = {{"success", false}, {"error", message}};
        res.set_content(err.dump(), "application/json");
    });

    std::cout << "CPU Scheduling Simulator API listening on http://0.0.0.0:" << port << "\n";
    if (!server.listen("0.0.0.0", port)) {
        std::cerr << "Failed to bind server on port " << port << ".\n";
        return 1;
    }

    return 0;
}
