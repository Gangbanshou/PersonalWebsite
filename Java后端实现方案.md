# Java后端实现方案

本文档详细介绍如何使用Java技术栈来实现个人博客的后端服务，替代当前的Node.js实现。

## 技术栈选择

### 核心框架
- **Spring Boot 3.x** - 主框架，提供自动配置和快速开发
- **Spring Web** - RESTful API开发
- **Spring Data JPA** - 数据访问层
- **Spring Security** - 安全认证和授权
- **Spring Boot Actuator** - 监控和管理

### 数据库支持
- **H2** - 开发环境内存数据库
- **PostgreSQL** - 生产环境推荐（配合Supabase）
- **MySQL** - 可选（配合PlanetScale）
- **MongoDB** - NoSQL选项（配合MongoDB Atlas）

### 其他依赖
- **Jackson** - JSON序列化/反序列化
- **Validation** - 数据验证
- **Lombok** - 减少样板代码
- **MapStruct** - 对象映射
- **Springdoc OpenAPI** - API文档生成

## 项目结构

```
blog-backend/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── blog/
│   │   │           ├── BlogApplication.java
│   │   │           ├── config/
│   │   │           │   ├── SecurityConfig.java
│   │   │           │   ├── CorsConfig.java
│   │   │           │   └── DatabaseConfig.java
│   │   │           ├── controller/
│   │   │           │   ├── ArticleController.java
│   │   │           │   ├── CategoryController.java
│   │   │           │   ├── AuthController.java
│   │   │           │   └── AIController.java
│   │   │           ├── service/
│   │   │           │   ├── ArticleService.java
│   │   │           │   ├── CategoryService.java
│   │   │           │   ├── AuthService.java
│   │   │           │   └── AIService.java
│   │   │           ├── repository/
│   │   │           │   ├── ArticleRepository.java
│   │   │           │   ├── CategoryRepository.java
│   │   │           │   └── UserRepository.java
│   │   │           ├── entity/
│   │   │           │   ├── Article.java
│   │   │           │   ├── Category.java
│   │   │           │   └── User.java
│   │   │           ├── dto/
│   │   │           │   ├── ArticleDto.java
│   │   │           │   ├── CategoryDto.java
│   │   │           │   └── AuthDto.java
│   │   │           └── exception/
│   │   │               ├── GlobalExceptionHandler.java
│   │   │               └── CustomExceptions.java
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── data.sql
│   └── test/
│       └── java/
│           └── com/
│               └── blog/
│                   ├── BlogApplicationTests.java
│                   ├── controller/
│                   ├── service/
│                   └── repository/
├── pom.xml
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## 核心代码实现

### 1. 主应用类

```java
// BlogApplication.java
package com.blog;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class BlogApplication {
    public static void main(String[] args) {
        SpringApplication.run(BlogApplication.class, args);
    }
}
```

### 2. 实体类定义

```java
// Article.java
package com.blog.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "articles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Article {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 255)
    private String title;
    
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;
    
    @Column(columnDefinition = "TEXT")
    private String summary;
    
    @Column(length = 100)
    private String category;
    
    @ElementCollection
    @CollectionTable(name = "article_tags", joinColumns = @JoinColumn(name = "article_id"))
    @Column(name = "tag")
    private List<String> tags;
    
    @Column(length = 100)
    private String author = "admin";
    
    @Column(nullable = false)
    private Boolean published = true;
    
    private Integer readingTime;
    
    @Column(nullable = false)
    private Integer viewCount = 0;
    
    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}

// Category.java
package com.blog.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Category {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true, length = 100)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}

// User.java
package com.blog.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class User implements UserDetails {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true, length = 255)
    private String email;
    
    @Column(nullable = false, unique = true, length = 100)
    private String username;
    
    @Column(nullable = false)
    private String password;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.USER;
    
    @Column(nullable = false)
    private Boolean enabled = true;
    
    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }
    
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }
    
    @Override
    public boolean isAccountNonLocked() {
        return true;
    }
    
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }
    
    @Override
    public boolean isEnabled() {
        return enabled;
    }
    
    public enum Role {
        USER, ADMIN
    }
}
```

### 3. 数据访问层

```java
// ArticleRepository.java
package com.blog.repository;

import com.blog.entity.Article;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ArticleRepository extends JpaRepository<Article, Long> {
    
    // 按发布状态查询
    Page<Article> findByPublishedOrderByCreatedAtDesc(Boolean published, Pageable pageable);
    
    // 按分类查询
    Page<Article> findByCategoryAndPublishedOrderByCreatedAtDesc(String category, Boolean published, Pageable pageable);
    
    // 按标签查询
    @Query("SELECT a FROM Article a WHERE :tag MEMBER OF a.tags AND a.published = :published ORDER BY a.createdAt DESC")
    Page<Article> findByTagAndPublished(@Param("tag") String tag, @Param("published") Boolean published, Pageable pageable);
    
    // 全文搜索
    @Query("SELECT a FROM Article a WHERE (LOWER(a.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(a.content) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND a.published = :published ORDER BY a.createdAt DESC")
    Page<Article> searchByKeywordAndPublished(@Param("keyword") String keyword, @Param("published") Boolean published, Pageable pageable);
    
    // 获取所有分类
    @Query("SELECT DISTINCT a.category FROM Article a WHERE a.published = true AND a.category IS NOT NULL")
    List<String> findDistinctCategories();
    
    // 获取所有标签
    @Query("SELECT DISTINCT tag FROM Article a JOIN a.tags tag WHERE a.published = true")
    List<String> findDistinctTags();
}

// CategoryRepository.java
package com.blog.repository;

import com.blog.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findByName(String name);
    boolean existsByName(String name);
}

// UserRepository.java
package com.blog.repository;

import com.blog.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
}
```

### 4. 服务层

```java
// ArticleService.java
package com.blog.service;

import com.blog.dto.ArticleDto;
import com.blog.entity.Article;
import com.blog.repository.ArticleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class ArticleService {
    
    private final ArticleRepository articleRepository;
    
    public Page<Article> getAllArticles(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return articleRepository.findByPublishedOrderByCreatedAtDesc(true, pageable);
    }
    
    public Optional<Article> getArticleById(Long id) {
        return articleRepository.findById(id);
    }
    
    public Page<Article> getArticlesByCategory(String category, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return articleRepository.findByCategoryAndPublishedOrderByCreatedAtDesc(category, true, pageable);
    }
    
    public Page<Article> getArticlesByTag(String tag, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return articleRepository.findByTagAndPublished(tag, true, pageable);
    }
    
    public Page<Article> searchArticles(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return articleRepository.searchByKeywordAndPublished(keyword, true, pageable);
    }
    
    public Article createArticle(ArticleDto articleDto) {
        Article article = new Article();
        article.setTitle(articleDto.getTitle());
        article.setContent(articleDto.getContent());
        article.setSummary(articleDto.getSummary());
        article.setCategory(articleDto.getCategory());
        article.setTags(articleDto.getTags());
        article.setAuthor(articleDto.getAuthor());
        article.setPublished(articleDto.getPublished());
        article.setReadingTime(articleDto.getReadingTime());
        
        return articleRepository.save(article);
    }
    
    public Article updateArticle(Long id, ArticleDto articleDto) {
        Article article = articleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        
        article.setTitle(articleDto.getTitle());
        article.setContent(articleDto.getContent());
        article.setSummary(articleDto.getSummary());
        article.setCategory(articleDto.getCategory());
        article.setTags(articleDto.getTags());
        article.setPublished(articleDto.getPublished());
        article.setReadingTime(articleDto.getReadingTime());
        
        return articleRepository.save(article);
    }
    
    public void deleteArticle(Long id) {
        articleRepository.deleteById(id);
    }
    
    public void incrementViewCount(Long id) {
        Article article = articleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        article.setViewCount(article.getViewCount() + 1);
        articleRepository.save(article);
    }
    
    public List<String> getAllCategories() {
        return articleRepository.findDistinctCategories();
    }
    
    public List<String> getAllTags() {
        return articleRepository.findDistinctTags();
    }
}
```

### 5. 控制器层

```java
// ArticleController.java
package com.blog.controller;

import com.blog.dto.ArticleDto;
import com.blog.entity.Article;
import com.blog.service.ArticleService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/articles")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ArticleController {
    
    private final ArticleService articleService;
    
    @GetMapping
    public ResponseEntity<Page<Article>> getAllArticles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<Article> articles = articleService.getAllArticles(page, size);
        return ResponseEntity.ok(articles);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Article> getArticleById(@PathVariable Long id) {
        return articleService.getArticleById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/category/{category}")
    public ResponseEntity<Page<Article>> getArticlesByCategory(
            @PathVariable String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<Article> articles = articleService.getArticlesByCategory(category, page, size);
        return ResponseEntity.ok(articles);
    }
    
    @GetMapping("/tag/{tag}")
    public ResponseEntity<Page<Article>> getArticlesByTag(
            @PathVariable String tag,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<Article> articles = articleService.getArticlesByTag(tag, page, size);
        return ResponseEntity.ok(articles);
    }
    
    @GetMapping("/search")
    public ResponseEntity<Page<Article>> searchArticles(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<Article> articles = articleService.searchArticles(keyword, page, size);
        return ResponseEntity.ok(articles);
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Article> createArticle(@Valid @RequestBody ArticleDto articleDto) {
        Article article = articleService.createArticle(articleDto);
        return ResponseEntity.ok(article);
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Article> updateArticle(
            @PathVariable Long id,
            @Valid @RequestBody ArticleDto articleDto) {
        Article article = articleService.updateArticle(id, articleDto);
        return ResponseEntity.ok(article);
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteArticle(@PathVariable Long id) {
        articleService.deleteArticle(id);
        return ResponseEntity.noContent().build();
    }
    
    @PostMapping("/{id}/view")
    public ResponseEntity<Void> incrementViewCount(@PathVariable Long id) {
        articleService.incrementViewCount(id);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getAllCategories() {
        List<String> categories = articleService.getAllCategories();
        return ResponseEntity.ok(categories);
    }
    
    @GetMapping("/tags")
    public ResponseEntity<List<String>> getAllTags() {
        List<String> tags = articleService.getAllTags();
        return ResponseEntity.ok(tags);
    }
}
```

### 6. 配置文件

```yaml
# application.yml
spring:
  application:
    name: blog-backend
  profiles:
    active: dev
  
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false
    properties:
      hibernate:
        format_sql: true
        dialect: org.hibernate.dialect.PostgreSQLDialect
  
  security:
    jwt:
      secret: ${JWT_SECRET:your-secret-key-here}
      expiration: 86400000 # 24 hours

server:
  port: 8080
  servlet:
    context-path: /api

logging:
  level:
    com.blog: INFO
    org.springframework.security: DEBUG

---
# application-dev.yml
spring:
  config:
    activate:
      on-profile: dev
  
  datasource:
    url: jdbc:h2:mem:blogdb
    driver-class-name: org.h2.Driver
    username: sa
    password: 
  
  h2:
    console:
      enabled: true
      path: /h2-console
  
  jpa:
    hibernate:
      ddl-auto: create-drop
    show-sql: true

logging:
  level:
    root: INFO
    com.blog: DEBUG

---
# application-prod.yml
spring:
  config:
    activate:
      on-profile: prod
  
  datasource:
    url: ${DATABASE_URL}
    driver-class-name: org.postgresql.Driver
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
  
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false

logging:
  level:
    root: WARN
    com.blog: INFO
```

### 7. Maven配置

```xml
<!-- pom.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
        <relativePath/>
    </parent>
    
    <groupId>com.blog</groupId>
    <artifactId>blog-backend</artifactId>
    <version>1.0.0</version>
    <name>blog-backend</name>
    <description>Personal Blog Backend with Spring Boot</description>
    
    <properties>
        <java.version>17</java.version>
        <mapstruct.version>1.5.5.Final</mapstruct.version>
        <springdoc.version>2.2.0</springdoc.version>
    </properties>
    
    <dependencies>
        <!-- Spring Boot Starters -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>
        
        <!-- Database Drivers -->
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>runtime</scope>
        </dependency>
        
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
        
        <!-- JWT -->
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-api</artifactId>
            <version>0.11.5</version>
        </dependency>
        
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-impl</artifactId>
            <version>0.11.5</version>
            <scope>runtime</scope>
        </dependency>
        
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-jackson</artifactId>
            <version>0.11.5</version>
            <scope>runtime</scope>
        </dependency>
        
        <!-- Lombok -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>
        
        <!-- MapStruct -->
        <dependency>
            <groupId>org.mapstruct</groupId>
            <artifactId>mapstruct</artifactId>
            <version>${mapstruct.version}</version>
        </dependency>
        
        <!-- API Documentation -->
        <dependency>
            <groupId>org.springdoc</groupId>
            <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
            <version>${springdoc.version}</version>
        </dependency>
        
        <!-- Test Dependencies -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        
        <dependency>
            <groupId>org.springframework.security</groupId>
            <artifactId>spring-security-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>
            
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.11.0</version>
                <configuration>
                    <source>17</source>
                    <target>17</target>
                    <annotationProcessorPaths>
                        <path>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                            <version>${lombok.version}</version>
                        </path>
                        <path>
                            <groupId>org.mapstruct</groupId>
                            <artifactId>mapstruct-processor</artifactId>
                            <version>${mapstruct.version}</version>
                        </path>
                    </annotationProcessorPaths>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

## 部署方案

### 1. Railway部署

```dockerfile
# Dockerfile
FROM openjdk:17-jdk-slim

WORKDIR /app

COPY target/blog-backend-1.0.0.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
```

```json
// railway.json
{
  "build": {
    "builder": "DOCKERFILE"
  },
  "deploy": {
    "startCommand": "java -jar app.jar",
    "healthcheckPath": "/api/actuator/health"
  }
}
```

### 2. 环境变量配置

```bash
# Railway环境变量
SPRING_PROFILES_ACTIVE=prod
DATABASE_URL=postgresql://username:password@host:port/database
DB_USERNAME=your_username
DB_PASSWORD=your_password
JWT_SECRET=your-super-secret-jwt-key-here
AI_API_KEY=your-ai-api-key
CORS_ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app
```

### 3. 构建和部署脚本

```bash
#!/bin/bash
# build-and-deploy.sh

echo "Building Java backend..."
mvn clean package -DskipTests

echo "Building Docker image..."
docker build -t blog-backend .

echo "Deploying to Railway..."
railway up

echo "Deployment completed!"
```

## 与前端集成

### 1. API接口对照表

| Node.js 接口 | Java 接口 | 说明 |
|-------------|-----------|------|
| GET /api/articles | GET /api/articles | 获取文章列表 |
| GET /api/articles/:id | GET /api/articles/{id} | 获取单篇文章 |
| POST /api/articles | POST /api/articles | 创建文章 |
| PUT /api/articles/:id | PUT /api/articles/{id} | 更新文章 |
| DELETE /api/articles/:id | DELETE /api/articles/{id} | 删除文章 |
| GET /api/categories | GET /api/articles/categories | 获取分类列表 |
| POST /api/auth/login | POST /api/auth/login | 用户登录 |

### 2. 前端配置修改

```javascript
// config.js 修改
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-java-backend.railway.app/api'
  : 'http://localhost:8080/api';

// 更新API调用
class ArticleAPI {
  static async getAllArticles(page = 0, size = 10) {
    const response = await fetch(`${API_BASE_URL}/articles?page=${page}&size=${size}`);
    return response.json();
  }
  
  static async getArticleById(id) {
    const response = await fetch(`${API_BASE_URL}/articles/${id}`);
    return response.json();
  }
  
  // 其他API方法...
}
```

## 优势对比

### Java后端优势
- ✅ **类型安全** - 编译时错误检查
- ✅ **性能优异** - JVM优化，高并发处理能力
- ✅ **生态丰富** - Spring生态系统完善
- ✅ **企业级** - 成熟的企业级解决方案
- ✅ **可维护性** - 强类型系统，代码结构清晰
- ✅ **安全性** - Spring Security提供全面的安全保障
- ✅ **监控完善** - Actuator提供生产级监控
- ✅ **测试友好** - 完善的测试框架支持

### Node.js后端优势
- ✅ **开发速度快** - JavaScript全栈开发
- ✅ **轻量级** - 内存占用相对较小
- ✅ **JSON处理** - 原生JSON支持
- ✅ **前端友好** - 相同的语言和生态

## 迁移建议

### 渐进式迁移
1. **阶段一** - 保持Node.js，添加Java版本作为备选
2. **阶段二** - 部分API迁移到Java（如文章管理）
3. **阶段三** - 完全迁移到Java后端

### 选择建议
- **选择Java** - 如果你熟悉Java，追求类型安全和企业级特性
- **保持Node.js** - 如果你更熟悉JavaScript，项目规模较小
- **混合方案** - 核心业务用Java，简单API用Node.js

## 总结

Java后端实现完全可行，Spring Boot提供了现代化的开发体验，与Node.js相比在类型安全、性能和企业级特性方面有优势。选择哪种技术栈主要取决于你的技术背景、项目需求和长期规划。