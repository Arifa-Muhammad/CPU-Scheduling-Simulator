#include "controllers/ScheduleController.hpp"
#include "utils/JsonSerializer.hpp"

#include <nlohmann/json.hpp>
#include <string>
#include <vector>

namespace scheduler {

namespace {

void setCorsHeaders(httplib::Response& res) {
    res.set_header("Access-Control-Allow-Origin", "*");
    res.set_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.set_header("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

void sendJson(httplib::Response& res, int status, const nlohmann::json& body) {
    setCorsHeaders(res);
    res.status = status;
    res.set_content(body.dump(), "application/json");
}

void sendError(httplib::Response& res, int status, const std::string& message) {
    sendJson(res, status, {{"success", false}, {"error", message}});
}

} // namespace

ScheduleController::ScheduleController(const SimulationService& service)
    : service_(service) {}

void ScheduleController::registerRoutes(httplib::Server& server) const {
    // Handle CORS preflight requests for all API routes.
    server.Options(R"(/api/.*)", [](const httplib::Request&, httplib::Response& res) {
        setCorsHeaders(res);
        res.status = 204;
    });

    server.Get("/api/health", [](const httplib::Request&, httplib::Response& res) {
        sendJson(res, 200, {
            {"success", true},
            {"status", "ok"},
            {"service", "CPU Scheduling Simulator API"},
            {"version", "1.0.0"}
        });
    });

    server.Get("/api/algorithms", [this](const httplib::Request&, httplib::Response& res) {
        const std::vector<AlgorithmInfo> algos = service_.listAlgorithms();
        nlohmann::json arr = nlohmann::json::array();
        for (std::size_t i = 0; i < algos.size(); ++i) {
            arr.push_back(algorithmInfoToJson(algos[i]));
        }
        sendJson(res, 200, {{"success", true}, {"algorithms", arr}});
    });

    server.Post("/api/simulate", [this](const httplib::Request& req, httplib::Response& res) {
        nlohmann::json body;
        try {
            body = nlohmann::json::parse(req.body);
        } catch (const nlohmann::json::parse_error&) {
            sendError(res, 400, "Invalid JSON request body.");
            return;
        }

        if (!body.is_object()) {
            sendError(res, 400, "Request body must be a JSON object.");
            return;
        }

        if (!body.contains("algorithm") || !body["algorithm"].is_string()) {
            sendError(res, 400, "Missing or invalid 'algorithm' field.");
            return;
        }

        if (!body.contains("processes")) {
            sendError(res, 400, "Missing 'processes' field.");
            return;
        }

        ParsedProcesses parsed = parseProcessesJson(body["processes"]);
        if (!parsed.ok) {
            sendError(res, 400, parsed.error);
            return;
        }

        SimulationConfig cfg;
        cfg.algorithm = body["algorithm"].get<std::string>();

        if (body.contains("timeQuantum")) {
            if (!body["timeQuantum"].is_number_integer() && !body["timeQuantum"].is_number_unsigned()) {
                sendError(res, 400, "'timeQuantum' must be an integer.");
                return;
            }
            cfg.timeQuantum = body["timeQuantum"].get<int>();
        }

        if (body.contains("lowerNumberIsHigherPriority")) {
            if (!body["lowerNumberIsHigherPriority"].is_boolean()) {
                sendError(res, 400, "'lowerNumberIsHigherPriority' must be a boolean.");
                return;
            }
            cfg.lowerNumberIsHigherPriority = body["lowerNumberIsHigherPriority"].get<bool>();
        }

        const SimulationResult result = service_.simulate(parsed.processes, cfg, parsed.idToLabel);
        if (!result.success) {
            sendError(res, 400, result.error);
            return;
        }

        sendJson(res, 200, simulationResultToJson(result, parsed.idToLabel));
    });

    server.Post("/api/compare", [this](const httplib::Request& req, httplib::Response& res) {
        nlohmann::json body;
        try {
            body = nlohmann::json::parse(req.body);
        } catch (const nlohmann::json::parse_error&) {
            sendError(res, 400, "Invalid JSON request body.");
            return;
        }

        if (!body.is_object()) {
            sendError(res, 400, "Request body must be a JSON object.");
            return;
        }

        if (!body.contains("processes")) {
            sendError(res, 400, "Missing 'processes' field.");
            return;
        }

        ParsedProcesses parsed = parseProcessesJson(body["processes"]);
        if (!parsed.ok) {
            sendError(res, 400, parsed.error);
            return;
        }

        std::vector<std::string> algorithms;
        if (body.contains("algorithms")) {
            if (!body["algorithms"].is_array()) {
                sendError(res, 400, "'algorithms' must be an array of algorithm IDs.");
                return;
            }
            for (std::size_t i = 0; i < body["algorithms"].size(); ++i) {
                if (!body["algorithms"][i].is_string()) {
                    sendError(res, 400, "Each entry in 'algorithms' must be a string.");
                    return;
                }
                algorithms.push_back(body["algorithms"][i].get<std::string>());
            }
        }

        SimulationConfig cfg;
        if (body.contains("timeQuantum")) {
            if (!body["timeQuantum"].is_number_integer() && !body["timeQuantum"].is_number_unsigned()) {
                sendError(res, 400, "'timeQuantum' must be an integer.");
                return;
            }
            cfg.timeQuantum = body["timeQuantum"].get<int>();
        }

        if (body.contains("lowerNumberIsHigherPriority")) {
            if (!body["lowerNumberIsHigherPriority"].is_boolean()) {
                sendError(res, 400, "'lowerNumberIsHigherPriority' must be a boolean.");
                return;
            }
            cfg.lowerNumberIsHigherPriority = body["lowerNumberIsHigherPriority"].get<bool>();
        }

        const ComparisonResult comparison = service_.compare(parsed.processes, algorithms, cfg, parsed.idToLabel);
        if (!comparison.success) {
            sendError(res, 400, comparison.error);
            return;
        }

        sendJson(res, 200, comparisonResultToJson(comparison, parsed.idToLabel));
    });
}

} // namespace scheduler
