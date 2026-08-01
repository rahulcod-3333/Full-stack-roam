# Step 1: Build the Maven application
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app

# Copy the pom.xml and download dependencies
COPY pom.xml .
# Copy your actual source code
COPY src ./src

# Package the application (skipping tests to make deployment faster)
RUN mvn clean package -DskipTests

# Step 2: Run the built JAR file
FROM eclipse-temurin:21-jre
WORKDIR /app

# Copy the JAR from the build stage
COPY --from=build /app/target/*.jar app.jar

# Expose the exact port from your application.properties
EXPOSE 9091

# Run the Spring Boot application
ENTRYPOINT ["java", "-jar", "app.jar"]