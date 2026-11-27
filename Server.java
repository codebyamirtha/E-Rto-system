import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * E-RTO System - Basic Java Backend Server
 * ------------------------------------------
 * Serves the static frontend (index.html, style.css, script.js)
 * from the same folder this file is run in. No external libraries
 * needed - uses only the built-in com.sun.net.httpserver package
 * that ships with the JDK.
 *
 * HOW TO RUN (in VS Code terminal or any terminal):
 *   1. javac Server.java
 *   2. java Server
 *   3. Open http://localhost:8080 in your browser
 */
public class Server {

    private static final int PORT = 8080;

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.createContext("/", new StaticFileHandler());
        server.setExecutor(null); // default single-threaded executor
        server.start();

        System.out.println("=================================================");
        System.out.println(" E-RTO System server running");
        System.out.println(" Open this in your browser: http://localhost:" + PORT);
        System.out.println(" Press CTRL+C to stop the server");
        System.out.println("=================================================");
    }

    static class StaticFileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String requestPath = exchange.getRequestURI().getPath();

            // Default to index.html for the root request
            if (requestPath.equals("/")) {
                requestPath = "/index.html";
            }

            // Prevent directory traversal (e.g. someone requesting ../secrets.txt)
            Path base = new File(".").getCanonicalFile().toPath();
            Path target = new File("." + requestPath).getCanonicalFile().toPath();

            if (!target.startsWith(base) || !Files.exists(target) || Files.isDirectory(target)) {
                String notFound = "404 - File not found: " + requestPath;
                exchange.sendResponseHeaders(404, notFound.length());
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(notFound.getBytes());
                }
                return;
            }

            String contentType = getContentType(target.toString());
            exchange.getResponseHeaders().set("Content-Type", contentType);

            byte[] fileBytes;
            try (FileInputStream fis = new FileInputStream(target.toFile())) {
                fileBytes = fis.readAllBytes();
            }

            exchange.sendResponseHeaders(200, fileBytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(fileBytes);
            }
        }

        private String getContentType(String path) {
            if (path.endsWith(".html")) return "text/html; charset=UTF-8";
            if (path.endsWith(".css")) return "text/css; charset=UTF-8";
            if (path.endsWith(".js")) return "application/javascript; charset=UTF-8";
            if (path.endsWith(".png")) return "image/png";
            if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
            if (path.endsWith(".svg")) return "image/svg+xml";
            return "application/octet-stream";
        }
    }
}
