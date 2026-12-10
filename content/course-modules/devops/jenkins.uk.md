**Jenkins** — найстаріший популярний CI-сервер: безкоштовний, працює на вашій машині, розширюється приблизно двома тисячами плагінів. Нові проєкти обирають його рідко, але у великих компаніях його багато, тож на співбесідах про нього питають.

## Jenkinsfile

Декларативний конвеєр мовою, схожою на Groovy:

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

Зверніть увагу на одинарні лапки в `sh 'echo "$PASS"…'`: з подвійними Groovy вставив би пароль у текст команди, і він міг би потрапити в лог.

## Словник

- **Controller**: головний сервер: інтерфейс, розклад, конфігурація. Не запускайте на ньому збірки.
- **Agent**: машина, що виконує завдання; часто контейнер чи под Kubernetes, створений на одну збірку.
- **Multibranch Pipeline**: сам знаходить гілки й pull request.
- **Shared library**: спільний код Groovy для багатьох конвеєрів.
- **Credentials**: сховище секретів.

## За і проти

| За | Проти |
| --- | --- |
| повний контроль, працює в закритих мережах | сервер, плагіни й оновлення — на вас |
| плагін на все | плагіни конфліктують і мають вразливості |
| гнучкий Groovy | гнучкий Groovy стає спагеті |

«Навіщо переходити з Jenkins?» Розумна відповідь: вартість підтримки й безпеки, конфігурація поруч із кодом, готові runner-и; але перенести сотні конвеєрів не безкоштовно, тож робити це поступово.
