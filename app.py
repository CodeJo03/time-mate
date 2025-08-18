from flask import Flask, request, jsonify, render_template, session, Response
from flask_cors import CORS
from pymongo import MongoClient
import datetime
from functools import wraps
import json
from bson import ObjectId

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'  # 환경변수로 설정 권장
CORS(app)

# MongoDB 연결
uri = "mongodb+srv://woo15907:Gzoro15907@cluster0.fkjfyzu.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0&tlsAllowInvalidCertificates=true"
client = MongoClient(uri, 27017)
db = client.timemate

# 컬렉션
users = db.users
schedules = db.schedules
reviews = db.reviews
groups = db.groups

# 세션 인증 데코레이터
def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        user_id = session.get('user_id')
        if not user_id:
            return Response(json.dumps({'message': '로그인이 필요합니다.'}, ensure_ascii=False), status=401, mimetype='application/json')
        
        current_user = users.find_one({'_id': ObjectId(user_id)})
        if not current_user:
            return Response(json.dumps({'message': '유효하지 않은 세션입니다.'}, ensure_ascii=False), status=401, mimetype='application/json')

        return f(current_user, *args, **kwargs)
    return decorated

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()
        print(data)
        required_fields = ['email', 'user_id', 'password', 'name', 'school', 'origin_answer']
        for field in required_fields:
            if field not in data:
                return Response(json.dumps({'message': f'{field}는 필수 항목입니다.'}, ensure_ascii=False), status=400, mimetype='application/json')

        if users.find_one({'email': data['email']}):
            return Response(json.dumps({'message': '이미 존재하는 이메일입니다.'}, ensure_ascii=False), status=400, mimetype='application/json')

        if users.find_one({'user_id': data['user_id']}):
            return Response(json.dumps({'message': '이미 존재하는 아이디입니다.'}, ensure_ascii=False), status=400, mimetype='application/json')

        user_data = {
            'email': data['email'],
            'user_id': data['user_id'],
            'password': data['password'],
            'name': data['name'],
            'school': data['school'],
            'origin_answer': data['origin_answer'],
            'class_ids': ["자료구조"]  # 빈 리스트로 변경
        }
        print(user_data)
        result = users.insert_one(user_data)
        
        return Response(json.dumps({'message': '회원가입이 완료되었습니다.', 'userId': str(result.inserted_id)}, ensure_ascii=False), status=201, mimetype='application/json')
    except Exception as e:
        print("회원가입 에러:", e)
        return Response(json.dumps({'message': '서버 오류가 발생했습니다.', 'error': str(e)}, ensure_ascii=False), status=500, mimetype='application/json')

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        if not data.get('email') or not data.get('password'):
            return Response(json.dumps({'message': '이메일과 비밀번호를 입력해주세요.'}, ensure_ascii=False), status=400, mimetype='application/json')

        user = users.find_one({'email': data['email']})
        if not user or user['password'] != data['password']:
            return Response(json.dumps({'message': '이메일 또는 비밀번호가 올바르지 않습니다.'}, ensure_ascii=False), status=401, mimetype='application/json')

        session['user_id'] = str(user['_id'])

        return Response(json.dumps({
            'message': '로그인 성공',
            'user': {
                'id': str(user['_id']),
                'email': user['email'],
                'name': user['name']
                # 'student_id': user['student_id']  # 제거
            }
        }, ensure_ascii=False), status=200, mimetype='application/json')
    except Exception as e:
        return Response(json.dumps({'message': '서버 오류가 발생했습니다.', 'error': str(e)}, ensure_ascii=False), status=500, mimetype='application/json')

@app.route('/api/logout', methods=['POST'])
@login_required
def logout(current_user):
    session.clear()
    return Response(json.dumps({'message': '로그아웃 되었습니다.'}, ensure_ascii=False), status=200, mimetype='application/json')

@app.route('/api/schedules', methods=['GET'])
def get_schedules():
    try:
        schedules_list = []
        for item in schedules.find():
            schedules_list.append({
                'id': str(item.get('_id')),
                'name': item.get('name'),
                'day': item.get('day'),
                'startTime': item.get('startTime'),
                'duration': item.get('duration'),
                'room': item.get('room'),
                'professor': item.get('professor'),
                'type': item.get('type')
            })
        return Response(json.dumps(schedules_list, ensure_ascii=False), status=200, mimetype='application/json')
    except Exception as e:
        return Response(json.dumps({'message': '시간표 조회 오류', 'error': str(e)}, ensure_ascii=False), status=500, mimetype='application/json')

@app.route('/api/my-schedule', methods=['GET'])
def get_my_schedule():
    user_id = request.args.get('user_id')
    user = users.find_one({'_id': ObjectId(user_id)})  # user_id -> _id로 변경
    if not user:
        return Response(json.dumps({'message': '사용자를 찾을 수 없습니다.'}, ensure_ascii=False), status=404, mimetype='application/json')
    class_ids = user.get('class_ids', [])
    schedule_list = []
    for ids in class_ids:
        print(ids)
        if schedules.find_one({'_id': ObjectId(ids)}):
            print("success")
            temp = schedules.find_one({'_id': ObjectId(ids)})
            schedule_list.append({
                'id': str(temp.get('_id')),
                'name': temp.get('name'),
                'day': temp.get('day'),
                'startTime': temp.get('startTime'),
                'duration': temp.get('duration'),
                'room': temp.get('room'),
                'professor': temp.get('professor'),
                'type': temp.get('type')
            })
    return Response(json.dumps(schedule_list, ensure_ascii=False), status=200, mimetype='application/json')

@app.route('/api/reviews', methods=['GET'])
def get_reviews():
    try:
        review_list = []
        for item in reviews.find():
            review_list.append({
                'id': str(item.get('_id')),
                'course': item.get('course'),
                'rating': item.get('rating'),
                'comments': item.get('comments', []),
                'createdAt': str(item.get('createdAt'))
            })
        return Response(json.dumps(review_list, ensure_ascii=False), status=200, mimetype='application/json')
    except Exception as e:
        return Response(json.dumps({'message': '리뷰 조회 오류', 'error': str(e)}, ensure_ascii=False), status=500, mimetype='application/json')

@app.route('/api/reviews', methods=['POST'])
def submit_review():
    try:
        data = request.get_json()
        course = data.get('course')
        rating = int(data.get('rating'))
        content = data.get('content')
        user_id = session.get('user_id', '익명')
        now = datetime.datetime.utcnow()

        if not course or not rating or not content:
            return Response(json.dumps({'message': '모든 항목을 입력해주세요.'}, ensure_ascii=False), status=400, mimetype='application/json')

        # 해당 과목의 리뷰가 있는지 확인
        review = reviews.find_one({'course': course})

        if not review:
            # 없으면 새 리뷰 생성
            new_review = {
                'course': course,
                'rating': rating,
                'comments': [  # 여러 코멘트 저장
                    {
                        'content': content,
                        'author': user_id,
                        'createdAt': now.isoformat()
                    }
                ],
                'createdAt': now.isoformat()
            }
            reviews.insert_one(new_review)
        else:
            # 있으면 코멘트 추가, rating 평균 갱신
            comments = review.get('comments', [])
            comments.append({
                'content': content,
                'author': user_id,
                'createdAt': now.isoformat()
            })
            # rating 평균 계산
            prev_rating = review.get('rating', rating)
            avg_rating = int(round((prev_rating + rating) / 2))
            reviews.update_one(
                {'_id': review['_id']},
                {'$set': {'rating': avg_rating, 'comments': comments}}
            )

        return Response(json.dumps({'message': '강의평가가 등록되었습니다.'}, ensure_ascii=False), status=201, mimetype='application/json')
    except Exception as e:
        print("리뷰 등록 에러:", e)
        return Response(json.dumps({'message': '서버 오류가 발생했습니다.', 'error': str(e)}, ensure_ascii=False), status=500, mimetype='application/json')


@app.route('/api/groups', methods=['POST'])
def add_group():
    try:
        data = request.get_json()
        group_name = data.get('name')
        member_ids = data.get('member_ids', [])  # 사용자 id 리스트

        if not group_name or not member_ids:
            return Response(json.dumps({'message': '그룹명과 멤버 id를 입력하세요.'}, ensure_ascii=False), status=400, mimetype='application/json')

        # 멤버 정보 확인 및 members 리스트 생성
        members = []
        for uid in member_ids:
            user = users.find_one({'user_id': uid})
            if user:
                members.append({
                    'id': str(user['_id']),
                    'user_id': user['user_id'],
                    'name': user['name'],
                    'email': user['email'],
                    'class_ids': user.get('class_ids', [])  # 듣는 과목 id도 포함
                })

        if not members:
            return Response(json.dumps({'message': '유효한 멤버가 없습니다.'}, ensure_ascii=False), status=400, mimetype='application/json')

        group_data = {
            'name': group_name,
            'members': members,
            'createdAt': datetime.datetime.utcnow().isoformat()
        }
        result = groups.insert_one(group_data)

        return Response(json.dumps({'message': '그룹이 생성되었습니다.', 'groupId': str(result.inserted_id)}, ensure_ascii=False), status=201, mimetype='application/json')
    except Exception as e:
        print("그룹 생성 에러:", e)
        return Response(json.dumps({'message': '서버 오류가 발생했습니다.', 'error': str(e)}, ensure_ascii=False), status=500, mimetype='application/json')

@app.route('/api/groups', methods=['GET'])
def get_groups():
    user_id = request.args.get('user_id')
    if not user_id:
        return Response(json.dumps({'message': 'user_id가 필요합니다.'}, ensure_ascii=False), status=400, mimetype='application/json')

    try:
        group_list = []
        print
        for group in groups.find({'members.id': user_id}):
            group_list.append({
                'id': str(group.get('_id')),
                'name': group.get('name'),
                'members': group.get('members', []),
                'createdAt': group.get('createdAt')
            })
        print(group_list)
        return Response(json.dumps(group_list, ensure_ascii=False), status=200, mimetype='application/json')
    except Exception as e:
        print("그룹 목록 조회 에러:", e)
        return Response(json.dumps({'message': '그룹 목록 조회 오류', 'error': str(e)}, ensure_ascii=False), status=500, mimetype='application/json')

# todo 등록
@app.route('/api/todos', methods=['POST'])
def add_todo():
    try:
        data = request.get_json()
        group_id = data.get("group_id")
        subject = data.get("subject")
        content = data.get("content")

        if not subject or not content:
            return Response(
                json.dumps({'message': '모든 값을 입력하세요.'}, ensure_ascii=False),
                status=400,
                mimetype='application/json'
            )

        todo = {
            'id': str(ObjectId()),
            'subject': subject,
            'content': content,
            'createdAt': datetime.datetime.utcnow().isoformat(),
            'status': 'pending'
        }

        result = groups.update_one(
            {'_id': ObjectId(group_id)},
            {'$push': {'todos': todo}}
        )

        if result.modified_count == 0:
            return Response(
                json.dumps({'message': '그룹을 찾을 수 없습니다.'}, ensure_ascii=False),
                status=404,
                mimetype='application/json'
            )

        return Response(
            json.dumps({'message': 'TODO가 추가되었습니다.', 'todo': todo}, ensure_ascii=False),
            status=201,
            mimetype='application/json'
        )

    except Exception as e:
        print("TODO 추가 에러:", e)
        return Response(
            json.dumps({'message': '서버 오류 발생', 'error': str(e)}, ensure_ascii=False),
            status=500,
            mimetype='application/json'
        )

# todo 조회
@app.route('/api/todos', methods=['GET'])
def get_todos():
    try:
        group_id = request.args.get("group_id")
        if not group_id:
            return Response(
                json.dumps({'message': 'group_id가 필요합니다.'}, ensure_ascii=False),
                status=400,
                mimetype='application/json'
            )

        group = groups.find_one({'_id': ObjectId(group_id)}, {'todos': 1})
        if not group:
            return Response(
                json.dumps({'message': '그룹을 찾을 수 없습니다.'}, ensure_ascii=False),
                status=404,
                mimetype='application/json'
            )

        todos = group.get('todos', [])
        return Response(
            json.dumps(todos, ensure_ascii=False),
            status=200,
            mimetype='application/json'
        )

    except Exception as e:
        print("TODO 조회 에러:", e)
        return Response(
            json.dumps({'message': '서버 오류 발생', 'error': str(e)}, ensure_ascii=False),
            status=500,
            mimetype='application/json'
        )

@app.route('/api/friends', methods=['POST'])
def add_friend():
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        friend_user_id = data.get('friend_user_id')
        if not user_id or not friend_user_id:
            return jsonify({'message': 'user_id와 friend_user_id가 필요합니다.'}), 400

        user = users.find_one({'_id': ObjectId(user_id)})
        friend = users.find_one({'user_id': friend_user_id})
        if not user or not friend:
            return jsonify({'message': '유효하지 않은 사용자입니다.'}), 404

        # friends_ids 필드가 없으면 생성
        friends_ids = user.get('friends_ids', [])
        if friend_user_id in friends_ids:
            return jsonify({'message': '이미 친구입니다.'}), 400
        print(friend_user_id,user_id)

        friends_ids.append(friend_user_id)
        users.update_one({'_id': ObjectId(user_id)}, {'$set': {'friends_ids': friends_ids}})
        return jsonify({'message': '친구가 추가되었습니다.'}), 200
    except Exception as e:
        return jsonify({'message': '서버 오류', 'error': str(e)}), 500

@app.route('/api/friends', methods=['GET'])
def get_friends():
    user_id = request.args.get('user_id')
    if not user_id:
        return jsonify({'message': 'user_id가 필요합니다.'}), 400
    user = users.find_one({'_id': ObjectId(user_id)})
    if not user:
        return jsonify({'message': '사용자를 찾을 수 없습니다.'}), 404
    friends_ids = user.get('friends_ids', [])
    friends = []
    for fid in friends_ids:
        f = users.find_one({'user_id': fid})
        if f:
            friends.append({
                'user_id': f['user_id'],
                'name': f['name'],
                'class_ids': f.get('class_ids', [])
            })
    return jsonify({'friends': friends}), 200
# 마이페이지 이동
@app.route('/mypage')
def mypage():
    return render_template('mypage.html')

# 이하 review, group 관련 API들도 같은 방식으로 Response로 변환
# ObjectId는 str() 변환 후 응답

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5004)