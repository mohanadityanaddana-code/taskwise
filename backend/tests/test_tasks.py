import pytest


# ---- Unit Tests ----


class TestCreateTask:
    """Unit tests for POST /tasks."""

    @pytest.mark.pr1
    def test_create_task_returns_201(self, client):
        response = client.post("/tasks", json={"title": "Buy groceries"})
        assert response.status_code == 201

    @pytest.mark.pr1
    def test_create_task_returns_correct_shape(self, client):
        response = client.post("/tasks", json={"title": "Buy groceries"})
        data = response.json()
        assert data["title"] == "Buy groceries"
        assert data["completed"] is False
        assert "id" in data
        assert isinstance(data["id"], int)

    @pytest.mark.pr1
    def test_create_task_missing_title_returns_422(self, client):
        response = client.post("/tasks", json={})
        assert response.status_code == 422

    @pytest.mark.pr1
    def test_create_task_empty_title_returns_422(self, client):
        response = client.post("/tasks", json={"title": ""})
        assert response.status_code == 422

    @pytest.mark.pr1
    def test_create_task_whitespace_title_returns_422(self, client):
        response = client.post("/tasks", json={"title": "   "})
        assert response.status_code == 422


class TestGetTasks:
    """Unit tests for GET /tasks."""

    @pytest.mark.pr1
    def test_get_tasks_empty(self, client):
        response = client.get("/tasks")
        assert response.status_code == 200
        assert response.json() == []

    @pytest.mark.pr1
    def test_get_tasks_returns_created_tasks(self, client):
        client.post("/tasks", json={"title": "Task A"})
        client.post("/tasks", json={"title": "Task B"})
        response = client.get("/tasks")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2
        titles = [t["title"] for t in data]
        assert "Task A" in titles
        assert "Task B" in titles


class TestUpdateTask:
    """Unit tests for PATCH /tasks/{id}."""

    @pytest.mark.pr1
    def test_patch_update_title(self, client):
        create = client.post("/tasks", json={"title": "Old"}).json()
        response = client.patch(f"/tasks/{create['id']}", json={"title": "New"})
        assert response.status_code == 200
        assert response.json()["title"] == "New"
        assert response.json()["completed"] is False  # preserved

    @pytest.mark.pr1
    def test_patch_update_completed_true(self, client):
        create = client.post("/tasks", json={"title": "Do it"}).json()
        response = client.patch(
            f"/tasks/{create['id']}", json={"completed": True}
        )
        assert response.status_code == 200
        assert response.json()["completed"] is True
        assert response.json()["title"] == "Do it"  # preserved

    @pytest.mark.pr1
    def test_patch_update_completed_false(self, client):
        create = client.post("/tasks", json={"title": "Do it"}).json()
        # First set to True
        client.patch(f"/tasks/{create['id']}", json={"completed": True})
        # Then set back to False
        response = client.patch(
            f"/tasks/{create['id']}", json={"completed": False}
        )
        assert response.status_code == 200
        assert response.json()["completed"] is False

    @pytest.mark.pr1
    def test_patch_preserves_omitted_fields(self, client):
        create = client.post("/tasks", json={"title": "Original"}).json()
        # Update only completed
        response = client.patch(
            f"/tasks/{create['id']}", json={"completed": True}
        )
        data = response.json()
        assert data["title"] == "Original"
        assert data["completed"] is True

    @pytest.mark.pr1
    def test_patch_unknown_id_returns_404(self, client):
        response = client.patch("/tasks/9999", json={"title": "Nope"})
        assert response.status_code == 404

    @pytest.mark.pr1
    def test_patch_empty_title_returns_422(self, client):
        create = client.post("/tasks", json={"title": "Valid"}).json()
        response = client.patch(f"/tasks/{create['id']}", json={"title": ""})
        assert response.status_code == 422


class TestDeleteTask:
    """Unit tests for DELETE /tasks/{id}."""

    @pytest.mark.pr1
    def test_delete_existing_returns_204(self, client):
        create = client.post("/tasks", json={"title": "Delete me"}).json()
        response = client.delete(f"/tasks/{create['id']}")
        assert response.status_code == 204

    @pytest.mark.pr1
    def test_delete_response_body_is_empty(self, client):
        create = client.post("/tasks", json={"title": "Delete me"}).json()
        response = client.delete(f"/tasks/{create['id']}")
        assert response.content == b""

    @pytest.mark.pr1
    def test_delete_unknown_id_returns_404(self, client):
        response = client.delete("/tasks/9999")
        assert response.status_code == 404


# ---- Integration Test ----


class TestTaskLifecycle:
    """Integration test: full CRUD lifecycle."""

    @pytest.mark.pr1
    def test_full_crud_lifecycle(self, client):
        # 1. Create a task
        create_resp = client.post("/tasks", json={"title": "Integration task"})
        assert create_resp.status_code == 201
        task = create_resp.json()
        task_id = task["id"]
        assert task["title"] == "Integration task"
        assert task["completed"] is False

        # 2. List tasks — should contain the created task
        list_resp = client.get("/tasks")
        assert list_resp.status_code == 200
        tasks = list_resp.json()
        assert len(tasks) == 1
        assert tasks[0]["id"] == task_id

        # 3. Update the task
        update_resp = client.patch(
            f"/tasks/{task_id}",
            json={"title": "Updated task", "completed": True},
        )
        assert update_resp.status_code == 200
        updated = update_resp.json()
        assert updated["title"] == "Updated task"
        assert updated["completed"] is True

        # 4. Verify the update persists via GET
        list_resp2 = client.get("/tasks")
        found = [t for t in list_resp2.json() if t["id"] == task_id][0]
        assert found["title"] == "Updated task"
        assert found["completed"] is True

        # 5. Delete the task
        delete_resp = client.delete(f"/tasks/{task_id}")
        assert delete_resp.status_code == 204
        assert delete_resp.content == b""

        # 6. Verify deletion — task list should be empty
        list_resp3 = client.get("/tasks")
        assert list_resp3.json() == []

        # 7. Deleting again should return 404
        delete_again = client.delete(f"/tasks/{task_id}")
        assert delete_again.status_code == 404
