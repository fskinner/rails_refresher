module Api
  class NotesController < ApplicationController
    before_action :set_topic

    def index
      render json: @topic.notes.search(params[:q]).order(:id)
    end

    def create
      note = @topic.notes.new(note_params)
      if note.save
        render json: note, status: :created
      else
        render json: { errors: note.errors }, status: :unprocessable_content
      end
    end

    def update
      note = @topic.notes.find(params[:id])
      if note.update(note_params)
        render json: note
      else
        render json: { errors: note.errors }, status: :unprocessable_content
      end
    end

    def destroy
      @topic.notes.find(params[:id]).destroy!
      head :no_content
    end

    private

    def set_topic
      @topic = @current_user.topics.find(params[:topic_id])
    end

    def note_params
      params.expect(note: %i[question answer])
    end
  end
end
