package com.ciphershare.controller;

import com.ciphershare.model.FileMetadata;
import com.ciphershare.service.FileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/files")
@CrossOrigin(origins = "*") // For local development testing
public class FileController {

    @Autowired
    private FileService fileService;

    @PostMapping("/upload")
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file,
                                   @RequestParam(value = "password", required = false) String password,
                                   @RequestParam(value = "expiryHours", required = false) Integer expiryHours,
                                   @RequestParam(value = "maxDownloads", required = false) Integer maxDownloads) {
        try {
            String id = fileService.uploadFile(file, password, expiryHours, maxDownloads);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("fileId", id);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/info/{id}")
    public ResponseEntity<?> getInfo(@PathVariable String id) {
        try {
            FileMetadata meta = fileService.getFileInfo(id);
            Map<String, Object> info = new HashMap<>();
            info.put("id", meta.getId());
            info.put("fileName", meta.getFileName());
            info.put("contentType", meta.getContentType());
            info.put("expiryTime", meta.getExpiryTime());
            info.put("maxDownloads", meta.getMaxDownloads());
            info.put("currentDownloads", meta.getCurrentDownloads());
            info.put("hasPassword", meta.getPasswordHash() != null);
            return ResponseEntity.ok(info);
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of("error", "File not found"));
        }
    }

    @PostMapping("/verify/{id}")
    public ResponseEntity<?> verify(@PathVariable String id, @RequestBody Map<String, String> body) {
        try {
            boolean isValid = fileService.verifyPassword(id, body.get("password"));
            if (!isValid) return ResponseEntity.status(401).body(Map.of("error", "Invalid password"));
            return ResponseEntity.ok(Map.of("success", true));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of("error", "File not found"));
        }
    }

    @PostMapping("/download/{id}")
    public ResponseEntity<?> download(@PathVariable String id, @RequestBody Map<String, String> body) {
        try {
            FileMetadata meta = fileService.getFileInfo(id);
            byte[] fileData = fileService.downloadFile(id, body.get("password"));

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(meta.getContentType()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + meta.getFileName() + "\"")
                    .body(fileData);
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my-files")
    public ResponseEntity<?> getMyFiles() {
        return ResponseEntity.ok(fileService.getAllFiles().stream().map(meta -> {
            Map<String, Object> info = new HashMap<>();
            info.put("id", meta.getId());
            info.put("fileName", meta.getFileName());
            info.put("contentType", meta.getContentType());
            info.put("expiryTime", meta.getExpiryTime());
            info.put("maxDownloads", meta.getMaxDownloads());
            info.put("currentDownloads", meta.getCurrentDownloads());
            info.put("hasPassword", meta.getPasswordHash() != null);
            return info;
        }).collect(Collectors.toList()));
    }
}
