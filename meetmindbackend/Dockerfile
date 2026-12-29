
# Stage 1: Build Spring Boot application
FROM maven:3.9.9-eclipse-temurin-21 AS build

WORKDIR /app

# Copy Maven configuration
COPY pom.xml .

# Copy application source code
COPY src ./src

# Build executable JAR
RUN mvn -B -DskipTests package

# Select the executable JAR
RUN set -eux; \
    JAR_FILE="$(find target -maxdepth 1 -type f -name '*.jar' ! -name '*.jar.original' | head -n 1)"; \
    test -n "$JAR_FILE"; \
    cp "$JAR_FILE" app.jar

# Stage 2: Run application
FROM eclipse-temurin:21-jre

WORKDIR /app

# Copy executable JAR
COPY --from=build /app/app.jar app.jar

# Application port
EXPOSE 8080

# Start Spring Boot
ENTRYPOINT ["java", "-jar", "app.jar"]