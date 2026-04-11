pipeline {
    agent any

    environment {
        DOCKERHUB_CREDENTIALS = credentials('dockerhub-credentials')   // Jenkins credential ID
        DOCKERHUB_USERNAME    = "${DOCKERHUB_CREDENTIALS_USR}"
        IMAGE_BACKEND         = "${DOCKERHUB_USERNAME}/pharmacore-backend"
        IMAGE_FRONTEND        = "${DOCKERHUB_USERNAME}/pharmacore-frontend"
        IMAGE_TAG             = "${env.BUILD_NUMBER}"
        EC2_HOST              = credentials('ec2-host')                 // Jenkins secret text
        EC2_SSH_KEY           = credentials('ec2-ssh-key')              // Jenkins SSH key credential
    }

    stages {

        // ── 1. Checkout ───────────────────────────────────────────────────────
        stage('Checkout') {
            steps {
                checkout scm
                echo "Branch: ${env.BRANCH_NAME} | Build: #${env.BUILD_NUMBER}"
            }
        }

        // ── 2. Build & Syntax Check ───────────────────────────────────────────
        stage('Build') {
            parallel {
                stage('Backend — Install') {
                    steps {
                        dir('backend') {
                            sh 'npm ci'
                            sh 'node --check server.js'
                        }
                    }
                }
                stage('Frontend — Install & Build') {
                    steps {
                        dir('frontend') {
                            sh 'npm ci'
                            sh 'CI=false npm run build'
                        }
                    }
                }
            }
        }

        // ── 3. Docker Image Creation ──────────────────────────────────────────
        stage('Docker Build') {
            steps {
                sh """
                    docker build -t ${IMAGE_BACKEND}:${IMAGE_TAG} \
                                 -t ${IMAGE_BACKEND}:latest \
                                 ./backend

                    docker build -t ${IMAGE_FRONTEND}:${IMAGE_TAG} \
                                 -t ${IMAGE_FRONTEND}:latest \
                                 --build-arg REACT_APP_API_URL=http://${EC2_HOST}:5000 \
                                 ./frontend
                """
            }
        }

        // ── 4. Push to DockerHub ──────────────────────────────────────────────
        stage('Push to DockerHub') {
            steps {
                sh 'echo $DOCKERHUB_CREDENTIALS_PSW | docker login -u $DOCKERHUB_CREDENTIALS_USR --password-stdin'
                sh """
                    docker push ${IMAGE_BACKEND}:${IMAGE_TAG}
                    docker push ${IMAGE_BACKEND}:latest
                    docker push ${IMAGE_FRONTEND}:${IMAGE_TAG}
                    docker push ${IMAGE_FRONTEND}:latest
                """
            }
        }

        // ── 5. Deploy on AWS EC2 ──────────────────────────────────────────────
        stage('Deploy to EC2') {
            when {
                branch 'main'
            }
            steps {
                sshagent(credentials: ['ec2-ssh-key']) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ubuntu@${EC2_HOST} '
                            cd /home/ubuntu/pharmacore &&
                            export DOCKERHUB_USERNAME=${DOCKERHUB_USERNAME} &&
                            docker compose pull &&
                            docker compose up -d --remove-orphans &&
                            docker image prune -f
                        '
                    """
                }
            }
        }
    }

    post {
        always {
            node('built-in') {
                sh 'docker logout || true'
            }
        }
        success {
            echo "Pipeline succeeded — build #${env.BUILD_NUMBER} deployed."
        }
        failure {
            echo "Pipeline failed — check logs above."
        }
    }
}
