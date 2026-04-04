FROM maven:3.9.6-eclipse-temurin-17-jammy AS build

WORKDIR /workspace/app
COPY pom.xml .
COPY src src

# Build inside docker container
RUN mvn package -DskipTests

FROM eclipse-temurin:17-jre-jammy
WORKDIR /work/

COPY --from=build /workspace/app/target/quarkus-app/lib/ /work/lib/
COPY --from=build /workspace/app/target/quarkus-app/*.jar /work/
COPY --from=build /workspace/app/target/quarkus-app/app/ /work/app/
COPY --from=build /workspace/app/target/quarkus-app/quarkus/ /work/quarkus/

EXPOSE 8080
USER 1001

CMD ["java", "-jar", "/work/quarkus-run.jar"]
