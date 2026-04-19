package com.ciphershare.service;

import com.ciphershare.model.FileMetadata;
import org.apache.commons.io.FileUtils;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.io.File;
import java.nio.ByteBuffer;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class FileService {
    private final String UPLOADS_DIR = "uploads";
    private final Map<String, FileMetadata> repository = new ConcurrentHashMap<>();
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public FileService() {
        File dir = new File(UPLOADS_DIR);
        if (!dir.exists()) dir.mkdirs();
    }

    public String uploadFile(MultipartFile file, String password, Integer expiryHours, Integer maxDownloads) throws Exception {
        String fileId = UUID.randomUUID().toString();
        String storageName = fileId + ".enc";
        File targetFile = new File(UPLOADS_DIR, storageName);

        // AES Key Generation
        KeyGenerator keyGen = KeyGenerator.getInstance("AES");
        keyGen.init(256);
        SecretKey secretKey = keyGen.generateKey();
        
        // IV Generation
        byte[] iv = new byte[16];
        new SecureRandom().nextBytes(iv);
        IvParameterSpec ivSpec = new IvParameterSpec(iv);

        // Encryption
        Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
        cipher.init(Cipher.ENCRYPT_MODE, secretKey, ivSpec);
        byte[] encryptedData = cipher.doFinal(file.getBytes());

        // Prepend IV to encrypted data
        ByteBuffer bb = ByteBuffer.allocate(iv.length + encryptedData.length);
        bb.put(iv);
        bb.put(encryptedData);
        
        FileUtils.writeByteArrayToFile(targetFile, bb.array());

        FileMetadata metadata = FileMetadata.builder()
                .id(fileId)
                .fileName(file.getOriginalFilename())
                .contentType(file.getContentType())
                .storagePath(storageName)
                .encryptionKey(Base64.getEncoder().encodeToString(secretKey.getEncoded()))
                .passwordHash(password != null && !password.isEmpty() ? passwordEncoder.encode(password) : null)
                .expiryTime(expiryHours != null ? LocalDateTime.now().plusHours(expiryHours) : null)
                .maxDownloads(maxDownloads != null ? maxDownloads : 100)
                .currentDownloads(0)
                .createdAt(LocalDateTime.now())
                .build();

        repository.put(fileId, metadata);
        return fileId;
    }

    public FileMetadata getFileInfo(String id) {
        FileMetadata meta = repository.get(id);
        if (meta == null) throw new RuntimeException("File not found");
        return meta;
    }

    public boolean verifyPassword(String id, String password) {
        FileMetadata meta = getFileInfo(id);
        if (meta.getPasswordHash() == null) return true;
        if (password == null) return false;
        return passwordEncoder.matches(password, meta.getPasswordHash());
    }

    public byte[] downloadFile(String id, String password) throws Exception {
        FileMetadata meta = getFileInfo(id);

        if (meta.isExpired()) throw new RuntimeException("Link expired");
        if (meta.isLimitReached()) throw new RuntimeException("Download limit reached");

        if (meta.getPasswordHash() != null) {
            if (!passwordEncoder.matches(password, meta.getPasswordHash())) {
                throw new RuntimeException("Invalid password");
            }
        }

        File encryptedFile = new File(UPLOADS_DIR, meta.getStoragePath());
        byte[] allData = FileUtils.readFileToByteArray(encryptedFile);

        // Extract IV
        byte[] iv = Arrays.copyOfRange(allData, 0, 16);
        byte[] encryptedData = Arrays.copyOfRange(allData, 16, allData.length);
        
        // Decrypt
        byte[] keyBytes = Base64.getDecoder().decode(meta.getEncryptionKey());
        SecretKey secretKey = new SecretKeySpec(keyBytes, "AES");
        
        Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
        cipher.init(Cipher.DECRYPT_MODE, secretKey, new IvParameterSpec(iv));
        
        byte[] decryptedData = cipher.doFinal(encryptedData);

        meta.setCurrentDownloads(meta.getCurrentDownloads() + 1);
        return decryptedData;
    }

    public Collection<FileMetadata> getAllFiles() {
        return repository.values();
    }
}
