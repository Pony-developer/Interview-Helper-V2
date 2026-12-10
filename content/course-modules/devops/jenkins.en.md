**Jenkins** is the oldest popular CI server: free, installed on your own machine, extended by about two thousand plugins. New projects rarely choose it, but large companies have a lot of it, so it comes up in interviews.

## Jenkinsfile

A declarative pipeline in a Groovy-like language:

```groovy
pipeline {
  agent { docker { image 'maven:3.9-eclipse-temurin-21' } }

  options {
    timeout(time: 20, unit: 'MINUTES')
    disableConcurrentBuilds()
  }

  environment {
    REGISTRY = 'registry.example.com'
  }

  stages {
    stage('Test') {
      parallel {
        stage('Unit') { steps { sh 'mvn -B test' } }
        stage('Lint') { steps { sh 'mvn -B checkstyle:check' } }
      }
    }
    stage('Push') {
      when { branch 'main' }
      steps {
        withCredentials([usernamePassword(credentialsId: 'registry',
            usernameVariable: 'USER', passwordVariable: 'PASS')]) {
          sh 'echo "$PASS" | docker login -u "$USER" --password-stdin $REGISTRY'
          sh "docker push $REGISTRY/shop:${env.GIT_COMMIT}"
        }
      }
    }
    stage('Deploy') {
      when { branch 'main' }
      steps {
        input message: 'Deploy to production?'
        sh './deploy.sh'
      }
    }
  }

  post {
    always  { junit '**/target/surefire-reports/*.xml' }
    failure { echo 'The build is broken' }
  }
}
```

Note the single quotes in `sh 'echo "$PASS"…'`: with double quotes Groovy would insert the password into the command text, and it could show up in the log.

## Words

- **Controller**: the main server: interface, schedule, configuration. Don't run builds on it.
- **Agent**: a machine that runs jobs; often a container or a Kubernetes pod made for one build.
- **Multibranch Pipeline**: finds branches and pull requests by itself.
- **Shared library**: common Groovy code for many pipelines.
- **Credentials**: the secret store.

## For and against

| For | Against |
| --- | --- |
| full control, works in closed networks | you maintain the server, plugins and updates |
| a plugin for everything | plugins conflict and have vulnerabilities |
| flexible Groovy | flexible Groovy turns into spaghetti |

"Why would you migrate from Jenkins?" A sensible answer: maintenance and security cost, configuration next to the code, ready-made runners; but moving hundreds of pipelines isn't free, so do it gradually.
