package com.ciphershare.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FileMetadata {
    private String id;
    private String fileName;
    private String contentType;
    private String storagePath;
    private String encryptionKey; // Base64
    private String passwordHash;
    private LocalDateTime expiryTime;
    private int maxDownloads;
    private int currentDownloads;
    private LocalDateTime createdAt;

    public boolean isExpired() {
        return expiryTime != null && LocalDateTime.now().isAfter(expiryTime);
    }

    public boolean isLimitReached() {
        return currentDownloads >= maxDownloads;
    }
}
