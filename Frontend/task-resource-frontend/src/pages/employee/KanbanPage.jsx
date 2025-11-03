import { useState, useEffect, useContext } from "react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, useDroppable } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { X, Calendar, User, Briefcase } from "lucide-react";
import AuthContext from "../../contexts/AuthContext";
import { useToast } from '../../components/Toast';
import { api } from '../../api/api';

// SortableItem component for drag and drop
function SortableItem({ id, task, containerId, onClick }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id,
    data: {
      containerId
    }
  });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'border-red-500';
      case 'Medium': return 'border-yellow-500';
      case 'Low': return 'border-green-500';
      default: return 'border-gray-500';
    }
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white p-4 mb-3 rounded-md shadow-sm border-l-4 ${getPriorityColor(task.priority)} ${isDragging ? 'shadow-lg' : ''}`}
      onClick={(e) => { e.stopPropagation(); onClick && onClick(); }}
    >
      <h3 className="font-medium mb-2">{task.title}</h3>
      <div className="flex items-center text-sm text-gray-600 mb-2">
        <Calendar size={14} className="mr-1" />
        <span>{formatDate(task.dueDate)}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className={`text-xs px-2 py-1 rounded-full ${
          task.priority === 'High' ? 'bg-red-100 text-red-800' :
          task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
        }`}>
          {task.priority}
        </span>
        <div className="flex items-center text-sm text-gray-600">
          <Briefcase size={14} className="mr-1" />
          <span>{task.projectName || 'No project'}</span>
        </div>
      </div>
    </div>
  );
}

export default function KanbanPage() {
  const [tasks, setTasks] = useState([]);
  const [columns, setColumns] = useState({
    'todo': { id: 'todo', title: 'To Do', taskIds: [] },
    'in-progress': { id: 'in-progress', title: 'In Progress', taskIds: [] },
    'done': { id: 'done', title: 'Done', taskIds: [] }
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const { authState } = useContext(AuthContext);
  const { showToast } = useToast();
  
  // Set up sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/tasks');
      let data = res.data;
      console.log('Fetched tasks:', data);
      
      // Fetch project names for each task
      const tasksWithProjectNames = await Promise.all(data.map(async (task) => {
        if (task.projectId) {
          try {
            const projectRes = await api.get(`/projects/${task.projectId}`);
            return { ...task, projectName: projectRes.data.name || 'No project' };
          } catch (error) {
            console.error(`Error fetching project for task ${task.id}:`, error);
            return { ...task, projectName: 'No project' };
          }
        }
        return { ...task, projectName: 'No project' };
      }));
      
      setTasks(tasksWithProjectNames);
  
      const newColumns = {
        'todo': { id: 'todo', title: 'To Do', taskIds: [] },
        'in-progress': { id: 'in-progress', title: 'In Progress', taskIds: [] },
        'done': { id: 'done', title: 'Done', taskIds: [] }
      };
  
      tasksWithProjectNames.forEach(task => {
        switch (task.status) {
          case 'ToDo':
            newColumns['todo'].taskIds.push(task.id);
            break;
          case 'InProgress':
            newColumns['in-progress'].taskIds.push(task.id);
            break;
          case 'Done':
            newColumns['done'].taskIds.push(task.id);
            break;
          default:
            newColumns['todo'].taskIds.push(task.id);
        }
      });
  
      setColumns(newColumns);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      showToast('Failed to load tasks', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      showToast('Task status updated', 'success');
      fetchTasks();
    } catch (error) {
      console.error('Error updating task status:', error);
      showToast('Failed to update task status', 'error');
      fetchTasks();
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (!active || !over) return;
    
    const taskId = active.id;
    const sourceContainerId = active.data.current.containerId;
    const containerIds = Object.keys(columns);
    const destinationContainerId = containerIds.includes(over.id) ? over.id : over.data?.current?.containerId;
    if (!destinationContainerId) return;
    
    if (sourceContainerId === destinationContainerId) {
      const sourceColumn = columns[sourceContainerId];
      const oldIndex = sourceColumn.taskIds.indexOf(taskId);
      const isOverItem = sourceColumn.taskIds.includes(over.id);
      const newIndex = isOverItem ? sourceColumn.taskIds.indexOf(over.id) : sourceColumn.taskIds.length - 1;
      if (oldIndex === newIndex) return;
      const newTaskIds = arrayMove(sourceColumn.taskIds, oldIndex, newIndex);
      setColumns({
        ...columns,
        [sourceContainerId]: { ...sourceColumn, taskIds: newTaskIds }
      });
      return;
    }
    
    const sourceColumn = columns[sourceContainerId];
    const destinationColumn = columns[destinationContainerId];
    const newSourceTaskIds = [...sourceColumn.taskIds];
    newSourceTaskIds.splice(newSourceTaskIds.indexOf(taskId), 1);
    const newDestinationTaskIds = [...destinationColumn.taskIds];
    newDestinationTaskIds.push(taskId);
    setColumns({
      ...columns,
      [sourceContainerId]: { ...sourceColumn, taskIds: newSourceTaskIds },
      [destinationContainerId]: { ...destinationColumn, taskIds: newDestinationTaskIds }
    });
    
    const statusMap = { 'todo': 'ToDo', 'in-progress': 'InProgress', 'done': 'Done' };
    updateTaskStatus(taskId, statusMap[destinationContainerId]);
  };

  const handleTaskClick = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTask(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Task Board</h1>
      
      <DndContext 
        sensors={sensors} 
        collisionDetection={closestCenter} 
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.values(columns).map(column => (
            <DroppableColumn key={column.id} column={column} tasks={tasks} onTaskClick={handleTaskClick} />
          ))}
        </div>
      </DndContext>
      
      {/* Task Detail Modal */}
      {isModalOpen && selectedTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">{selectedTask.title}</h2>
              <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Project</h3>
                  <p className="text-gray-900">{selectedTask.projectName || 'No project'}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
                  <p className="text-gray-900">{selectedTask.status}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Priority</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(selectedTask.priority)}`}>
                    {selectedTask.priority}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Due Date</h3>
                  <p className="text-gray-900">{formatDate(selectedTask.dueDate)}</p>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Description</h3>
                <p className="text-gray-900 whitespace-pre-line">{selectedTask.description || 'No description'}</p>
              </div>
              
              {selectedTask.resources && selectedTask.resources.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-500 mb-2">Resources</h3>
                  <div className="space-y-2">
                    {selectedTask.resources.map(resource => (
                      <div key={resource.id} className="flex items-center p-2 bg-gray-50 rounded-md">
                        <div>
                          <p className="font-medium">{resource.name}</p>
                          <p className="text-sm text-gray-500">{resource.type}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Assigned To</h3>
                <div className="flex items-center">
                  <User size={20} className="text-gray-400 mr-2" />
                  <span>{selectedTask.assigneeName || 'Unassigned'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DroppableColumn({ column, tasks, onTaskClick }) {
  const { setNodeRef } = useDroppable({ id: column.id });
  return (
    <div ref={setNodeRef} className="bg-gray-50 rounded-lg shadow-md">
      <h2 className="text-lg font-semibold p-4 border-b border-gray-200">
        {column.title} <span className="text-gray-500 text-sm ml-2">({column.taskIds.length})</span>
      </h2>
      <SortableContext items={column.taskIds} strategy={verticalListSortingStrategy}>
        <div className="p-4 min-h-[400px]" data-container-id={column.id}>
          {column.taskIds.map(taskId => {
            const task = tasks.find(t => t.id === taskId);
            if (!task) return null;
            return (
              <SortableItem
                key={taskId}
                id={taskId}
                task={task}
                containerId={column.id}
                onClick={() => onTaskClick(taskId)}
              />
            );
          })}
        </div>
      </SortableContext>
    </div>
  );
}