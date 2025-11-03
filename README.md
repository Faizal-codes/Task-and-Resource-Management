# Task and Resource Management System

A comprehensive Task and resource Management System built with ASP.NET Core and React, designed to streamline task tracking, resource allocation, and project management.

## Features

### User Management (8-12 hrs)
- **Role-based access control**: Admin, Manager, Employee, and Client roles
- **User authentication**: Secure login with JWT token authentication
- **User administration**: Create, view, and delete users (Admin only)

### Project Management (8-10 hrs)
- **Project lifecycle**: Create, view, update, and delete projects
- **Status tracking**: Planned, Ongoing, and Completed statuses with visual indicators
- **Validation**: Prevents marking projects as complete when tasks are incomplete
- **Manager assignment**: Assign managers to projects with filtering options

### Task Management (10-12 hrs)
- **Task creation and assignment**: Create tasks with title, description, assignee, priority, and due date
- **Status tracking**: ToDo, InProgress, and Done statuses
- **Priority levels**: Low, Medium, and High with color-coded indicators
- **Kanban board**: Drag-and-drop interface for visual task management
- **CSV export**: Export task lists to CSV format for reporting

- **Task Completion Rating**: Managers can rate employee performance on completed tasks
- **Performance Dashboard**: Employees can view their average performance rating
- **Company Performance Overview**: Admins can monitor overall company performance through aggregated ratings
- **Feedback Loop**: Creates a transparent system for performance evaluation and improvement

### Resource Management (6-8 hrs)
- **Resource types**: Human, Equipment, Budget, and Other
- **Availability tracking**: Available, InUse, and Reserved statuses
- **Resource allocation**: Assign resources to specific tasks
- **Quantity tracking**: Monitor resource quantities and availability

### Notifications (4-5 hrs)
- **Real-time updates**: Notifications for project updates, task assignments, and resource allocations
- **Notification management**: Mark as read, mark all as read
- **Filtering**: View all, sent, or received notifications
- **Unread count**: Visual indicator for unread notifications

### Role-Specific Dashboards (5-6 hrs)
- **Admin Dashboard**: User, project, and resource management
- **Manager Dashboard**: Project overview, task management, and resource allocation
- **Employee Dashboard**: Task assignments and updates
- **Client Dashboard**: Project progress tracking with visual indicators

##### Estimated Time:-
Approximately 45 - 55 Hours

## Technical Architecture

### Frontend
- **Framework**: React with Vite
- **Styling**: Tailwind CSS for responsive design
- **State Management**: React Context API
- **UI Components**: Custom components with responsive design for desktop and mobile
- **Drag and Drop**: DnD Kit for Kanban board functionality

### Backend
- **Framework**: ASP.NET Core 8.0
- **Database**: Entity Framework Core with Postgres Server
- **Authentication**: JWT token-based authentication
- **API**: RESTful API endpoints with role-based authorization
- **Services**: Dependency injection for service management

## API Endpoints

### Authentication
- `POST /api/auth/login`: User login
- `POST /api/auth/register`: User registration (Admin only)

### Users
- `GET /api/users`: Get all users (Admin, Manager)
- `GET /api/users/employees`: Get all employees (Admin, Manager)
- `GET /api/users/{id}`: Get user by ID (Admin)
- `POST /api/users`: Create new user (Admin)
- `DELETE /api/users/{id}`: Delete user (Admin)

### Projects
- `GET /api/projects`: Get all projects (filtered by role)
- `GET /api/projects/{id}`: Get project by ID
- `POST /api/projects`: Create new project (Admin, Manager)
- `PUT /api/projects/{id}`: Update project (Admin, Manager)
- `DELETE /api/projects/{id}`: Delete project (Admin)

### Tasks
- `GET /api/tasks`: Get all tasks (with optional projectId filter)
- `GET /api/tasks/{id}`: Get task by ID
- `POST /api/tasks`: Create new task (Manager)
- `PUT /api/tasks/{id}`: Update task (Manager, Employee)
- `DELETE /api/tasks/{id}`: Delete task (Manager)

### Resources
- `GET /api/resources`: Get all resources
- `GET /api/resources/{id}`: Get resource by ID
- `POST /api/resources`: Create new resource (Admin, Manager)
- `PUT /api/resources/{id}`: Update resource (Admin, Manager)
- `DELETE /api/resources/{id}`: Delete resource (Admin)

### Notifications
- `GET /api/notifications`: Get all notifications (with optional filter)
- `POST /api/notifications`: Create new notification (Admin, Manager)
- `PUT /api/notifications/{id}/read`: Mark notification as read
- `PUT /api/notifications/read-all`: Mark all notifications as read
- `GET /api/notifications/unread-count`: Get unread notification count

### Comments
- `GET /api/comments`: Get all comments (with optional taskId filter)
- `POST /api/comments`: Create new comment
- `DELETE /api/comments/{id}`: Delete comment

## Database Schema

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : manages
    USERS ||--o{ TASKS : assigned_to
    USERS ||--o{ COMMENTS : writes
    USERS ||--o{ NOTIFICATIONS : sends
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ TASKRATINGS : rates
    PROJECTS ||--o{ TASKS : contains
    PROJECTS ||--o{ NOTIFICATIONS : related_to
    TASKS ||--o{ COMMENTS : has
    TASKS ||--o{ TASKRESOURCES : uses
    TASKS ||--o{ TASKRATINGS : rated_by
    RESOURCES ||--o{ TASKRESOURCES : allocated_to

    USERS {
        int Id
        string Name
        string Email
        string PasswordHash
        enum Role
        DateTime CreatedAt
    }

    PROJECTS {
        int Id
        string Name
        string Description
        int ManagerId
        DateTime StartDate
        DateTime EndDate
        enum Status
    }

    TASKS {
        int Id
        int ProjectId
        string Title
        string Description
        int AssigneeId
        enum Priority
        enum Status
        DateTime DueDate
        DateTime CreatedAt
        DateTime UpdatedAt
    }

    RESOURCES {
        int Id
        string Name
        enum Type
        int Quantity
        int InUse
        int CreatedById
        enum AvailabilityStatus
    }

    TASKRESOURCES {
        int Id
        int TaskId
        int ResourceId
    }

    COMMENTS {
        int Id
        int TaskId
        int UserId
        string Message
        DateTime Timestamp
    }

    NOTIFICATIONS {
        int Id
        string Title
        string Message
        enum Type
        enum Status
        int SenderId
        int ReceiverId
        int ProjectId
        DateTime CreatedAt
        DateTime ReadAt
    }

    TASKRATINGS {
        int Id
        int TaskId
        int EmployeeId
        int ManagerId
        decimal Rating
        string Feedback
        DateTime RatedDate
    }
```

### Entity Details

#### User
- `Id`: int (Primary Key)
- `Name`: string
- `Email`: string
- `PasswordHash`: string
- `Role`: enum (Admin, Manager, Employee, Client)
- `CreatedAt`: DateTime

#### Project
- `Id`: int (Primary Key)
- `Name`: string
- `Description`: string
- `ManagerId`: int (Foreign Key to User)
- `StartDate`: DateTime
- `EndDate`: DateTime
- `Status`: enum (Planned, Ongoing, Completed)
- `Tasks`: Collection of Task

#### Task
- `Id`: int (Primary Key)
- `ProjectId`: int (Foreign Key to Project)
- `Title`: string
- `Description`: string
- `AssigneeId`: int? (Foreign Key to User)
- `Priority`: enum (Low, Medium, High)
- `Status`: enum (ToDo, InProgress, Done)
- `DueDate`: DateTime?
- `CreatedAt`: DateTime
- `UpdatedAt`: DateTime

#### Resource
- `Id`: int (Primary Key)
- `Name`: string
- `Type`: enum (Human, Equipment, Budget, Other)
- `Quantity`: int
- `InUse`: int
- `CreatedById`: int (Foreign Key to User)
- `AvailabilityStatus`: enum (Available, InUse, Reserved)

#### TaskResource
- `Id`: int (Primary Key)
- `TaskId`: int (Foreign Key to Task)
- `ResourceId`: int (Foreign Key to Resource)

#### Comment
- `Id`: int (Primary Key)
- `TaskId`: int (Foreign Key to Task)
- `UserId`: int (Foreign Key to User)
- `Message`: string
- `Timestamp`: DateTime

#### Notification
- `Id`: int (Primary Key)
- `Title`: string
- `Message`: string
- `Type`: enum (ProjectUpdate, TaskAssignment, ResourceAllocation, General)
- `Status`: enum (Unread, Read)
- `SenderId`: int (Foreign Key to User)
- `ReceiverId`: int (Foreign Key to User)
- `ProjectId`: int? (Foreign Key to Project)
- `CreatedAt`: DateTime
- `ReadAt`: DateTime?

#### TaskRating
- `Id`: int (Primary Key)
- `TaskId`: int (Foreign Key to Task)
- `EmployeeId`: int (Foreign Key to User)
- `ManagerId`: int (Foreign Key to User)
- `Rating`: decimal
- `Feedback`: string
- `RatedDate`: DateTime

## User Journeys

### Admin Dashboard

**Home Page**
- View system-wide metrics and KPIs
- Monitor overall resource utilization
- Track company-wide task completion rates
- View average employee performance ratings
![Admin Dashboard](/assets/AdminDashboard.png)

**User Management**
- Create, edit, and deactivate user accounts
- Assign user roles (Admin, Manager, Employee, Client)
- Reset user passwords when needed

**Project Management**
- Add new projects and assign them to managers
- Monitor project association with managers and other details regarding projects
- Adjust project status according to the progress

**Resource Management**
- Add new resource types to the system
- Monitor resource allocation across all projects
- Adjust resource quantities as needed

**Notifications**
- Send notifications to Managers for communication
- view all the sent and received notifications with filter
- mark them as read to let the other end user know that notification was read

**Reports**
- Generate system-wide reports on employees performance
- View resource utilization trends

### Manager Dashboard

**Home Page**
- View project metrics and team performance
- Monitor resource allocation across assigned projects
- Track task statuses and upcoming deadlines
- View team members' average performance ratings
![Admin Dashboard](/assets/ManagerDashboard.png)

**Project Management**
- Create and edit projects
- Assign clients to projects
- Set project timelines and milestones

**Task Management**
- Create tasks and assign to team members
- Allocate resources directly to tasks
- Track task progress and update statuses
- View task details and associated comments

**Resource Management**
- Add new resource types to the system
- Monitor resource allocation across all projects
- Adjust resource quantities as needed

**Notifications**
- Send notifications to Admin for communication
- view all the sent and received notifications with filter
- can view the comments made by employees regarding tasks
- mark comments and notifications as read to let the other end user know that notification was read

### Employee Dashboard

**Home Page**
- View assigned tasks and priorities
- See personal performance metrics
- See graphical analytics of stats
- View personal average performance rating
![Admin Dashboard](/assets/EmployeeDashboard.png)

**Task Management**
- View assigned tasks with details
- View tasks with filters according to status and priority

**Comments**
- Send comments for task
- View past comments for each tasks

**Kanban Board**
- Columnised organization of tasks according to status
- Drag and Drop tasks across columns to update task status
- View details about tasks

### Client Dashboard

**Home Page**
- View project progress overview
- See task completion statistics
- Track project timelines
![Admin Dashboard](/assets/ClientDashboard.png)

**Project View**
- View details of assigned projects
- Monitor task statuses within projects

## Setup and Installation

### Prerequisites
- .NET 8.0 SDK
- Node.js and npm
- Postgres Server