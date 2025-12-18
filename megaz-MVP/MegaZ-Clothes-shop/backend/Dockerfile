# Build Stage
FROM gradle:8.5.0-jdk17 AS build
WORKDIR /home/gradle/src
COPY --chown=gradle:gradle . .
RUN gradle build --no-daemon -x test

# Run Stage
FROM amazoncorretto:17-alpine
WORKDIR /app
COPY --from=build /home/gradle/src/build/libs/*.jar app.jar

EXPOSE 3000

# Environment variables should be passed at runtime
ENV DB_HOST_KR=localhost
ENV DB_PORT_KR=5432
ENV DB_HOST_GLOBAL=localhost
ENV DB_PORT_GLOBAL=5433
ENV DB_USER=user
ENV DB_PASSWORD=password

ENTRYPOINT ["java", "-jar", "app.jar"]
