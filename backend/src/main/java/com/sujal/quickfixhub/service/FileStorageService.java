package com.sujal.quickfixhub.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final long MAX_BYTES = 5L * 1024L * 1024L;
    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/jpg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp"
    );

    private final Path uploadRoot;

    public FileStorageService(@Value("${app.upload.dir:./uploads}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException e) {
            throw new IllegalStateException("Could not initialize upload directory: " + this.uploadRoot, e);
        }
    }

    public String storeImage(MultipartFile file, String prefix) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an image file to upload.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException("Image must be 5 MB or smaller.");
        }
        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        String ext = ALLOWED_TYPES.get(contentType);
        if (ext == null) {
            throw new IllegalArgumentException("Only JPEG, PNG, and WebP images are supported.");
        }

        String safePrefix = prefix.replaceAll("[^a-zA-Z0-9_-]", "");
        String filename = safePrefix + "-" + UUID.randomUUID() + ext;
        Path target = this.uploadRoot.resolve(filename).normalize();
        if (!target.startsWith(this.uploadRoot)) {
            throw new SecurityException("Invalid file destination.");
        }

        try {
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new RuntimeException("Failed to store image file.", e);
        }

        return "/api/uploads/" + filename;
    }

    public Path resolveFile(String filename) {
        if (filename == null || filename.isBlank() || filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
            return null;
        }
        Path target = this.uploadRoot.resolve(filename).normalize();
        if (!target.startsWith(this.uploadRoot) || !Files.exists(target) || !Files.isRegularFile(target)) {
            return null;
        }
        return target;
    }
}
