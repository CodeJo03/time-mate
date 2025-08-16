from pymongo import MongoClient
import datetime

# MongoDB 연결
uri = "mongodb+srv://woo15907:Gzoro15907@cluster0.fkjfyzu.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0&tlsAllowInvalidCertificates=true"
client = MongoClient(uri, 27017)
db = client.timemate

def setup_database():
    """데이터베이스 초기 설정"""
    
    # 컬렉션 생성 및 인덱스 설정
    
    # users 컬렉션
    users = db.users
    users.create_index("student_id", unique=True)
    users.create_index("password", unique=False)
    users.create_index("name", unique=False)
    users.create_index("email", unique=True)
    users.create_index("school", unique=False)
    users.create_index("origin_answer", unique=False)
    
    # schedules 컬렉션
    schedules = db.schedules
    schedules.create_index("userId")
    schedules.create_index([("userId", 1), ("day", 1), ("startTime", 1)])
    
    # reviews 컬렉션
    reviews = db.reviews
    reviews.create_index("course")
    reviews.create_index("userId")
    reviews.create_index("createdAt")
    
    # groups 컬렉션
    groups = db.groups
    groups.create_index("members")
    groups.create_index("createdBy")
    
    print("데이터베이스 설정이 완료되었습니다.")

def insert_sample_data():
    """샘플 데이터 삽입"""
    
    # 샘플 사용자 (비밀번호: password123)
    from werkzeug.security import generate_password_hash
    
    sample_users = [
        {
            'email': 'student1@university.ac.kr',
            'password': generate_password_hash('password123'),
            'name': '김학생',
            'student_id': '2021001',
            'school':'아주대',
            'origin_answer':'밥',
            'createdAt': datetime.datetime.utcnow()
        },
        {
            'email': 'student2@university.ac.kr',
            'password': generate_password_hash('password123'),
            'name': '이학생',
            'student_id': '2021002',
            'school':'경기대',
            'origin_answer':'국',
            'createdAt': datetime.datetime.utcnow()
        }
    ]
    
    users = db.users
    for user in sample_users:
        if not users.find_one({'email': user['email']}):
            users.insert_one(user)
    
    # 첫 번째 사용자의 ID 가져오기
    user1 = users.find_one({'email': 'student1@university.ac.kr'})
    user1_id = str(user1['_id'])
    
    # 샘플 시간표
    sample_schedules = [
        {
            'userId': user1_id,
            'name': '자료구조',
            'day': 1,  # 월요일
            'startTime': 9,
            'duration': 2,
            'room': '공학관 101호',
            'professor': '김교수',
            'type': 'computer',
            'createdAt': datetime.datetime.utcnow()
        },
        {
            'userId': user1_id,
            'name': '알고리즘',
            'day': 2,  # 화요일
            'startTime': 10,
            'duration': 1,
            'room': '공학관 201호',
            'professor': '이교수',
            'type': 'computer',
            'createdAt': datetime.datetime.utcnow()
        },
        {
            'userId': user1_id,
            'name': '데이터베이스',
            'day': 3,  # 수요일
            'startTime': 14,
            'duration': 2,
            'room': '공학관 301호',
            'professor': '박교수',
            'type': 'computer',
            'createdAt': datetime.datetime.utcnow()
        }
    ]
    
    schedules = db.schedules
    for schedule in sample_schedules:
        if not schedules.find_one({
            'userId': schedule['userId'],
            'name': schedule['name']
        }):
            schedules.insert_one(schedule)
    
    # 샘플 강의평가
    sample_reviews = [
        {
            'userId': user1_id,
            'course': '자료구조',
            'rating': 4,
            'content': '설명이 명확하고 과제가 적절했습니다. 추천합니다.',
            'createdAt': datetime.datetime.utcnow()
        },
        {
            'userId': user1_id,
            'course': '알고리즘',
            'rating': 5,
            'content': '어려웠지만 많이 배웠습니다. 교수님이 친절하세요.',
            'createdAt': datetime.datetime.utcnow()
        },
        {
            'userId': user1_id,
            'course': '데이터베이스',
            'rating': 3,
            'content': '내용은 좋지만 진도가 너무 빨라요.',
            'createdAt': datetime.datetime.utcnow()
        }
    ]
    
    reviews = db.reviews
    for review in sample_reviews:
        if not reviews.find_one({
            'userId': review['userId'],
            'course': review['course']
        }):
            reviews.insert_one(review)
    
    # 샘플 그룹
    sample_groups = [
        {
            'name': '알고리즘 스터디',
            'description': '코딩테스트 준비를 위한 알고리즘 스터디입니다.',
            'members': [user1_id],
            'createdBy': user1_id,
            'createdAt': datetime.datetime.utcnow()
        },
        {
            'name': '데이터베이스 프로젝트',
            'description': '데이터베이스 수업 팀 프로젝트 그룹입니다.',
            'members': [user1_id],
            'createdBy': user1_id,
            'createdAt': datetime.datetime.utcnow()
        }
    ]
    
    groups = db.groups
    for group in sample_groups:
        if not groups.find_one({
            'name': group['name'],
            'createdBy': group['createdBy']
        }):
            groups.insert_one(group)
    
    print("샘플 데이터가 삽입되었습니다.")

if __name__ == '__main__':
    setup_database()
    insert_sample_data()
    print("데이터베이스 초기화가 완료되었습니다.")
